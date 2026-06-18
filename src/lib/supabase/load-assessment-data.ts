import type { SupabaseClient } from "@supabase/supabase-js";
import { mapSupabaseAssessmentToPipeline } from "@/lib/sustainability/fetch-from-supabase";

export type LoadedAssessmentData = {
  assessmentId: string;
  assessmentStatus: string;
  organizationId: string;
  organizationName: string;
  questionCount: number;
  answeredCount: number;
  evidenceCount: number;
  subjectName: string;
  questions: ReturnType<typeof mapSupabaseAssessmentToPipeline>["questions"];
  responses: ReturnType<typeof mapSupabaseAssessmentToPipeline>["responses"];
  evidenceFiles: ReturnType<typeof mapSupabaseAssessmentToPipeline>["evidenceFiles"];
};

export async function loadAssessmentData(
  supabase: SupabaseClient,
  assessmentId: string,
): Promise<LoadedAssessmentData | { error: string }> {
  const { data: assessment, error: assessmentError } = await supabase
    .from("wci_assessments")
    .select(
      `
      id,
      status,
      framework_version_id,
      organization:wci_organizations!organization_id ( id, name )
    `,
    )
    .eq("id", assessmentId)
    .single();

  if (assessmentError || !assessment) {
    return { error: assessmentError?.message ?? "Assessment not found" };
  }

  const orgRaw = assessment.organization as
    | { id: string; name: string }
    | { id: string; name: string }[]
    | null;
  const org = Array.isArray(orgRaw) ? orgRaw[0] : orgRaw;
  if (!org) return { error: "Organization not found" };

  const [
    { data: allQuestions, error: questionsError },
    { data: responses, error: responsesError },
    { data: evidenceRows, error: evidenceError },
  ] = await Promise.all([
    supabase
      .from("wci_framework_questions")
      .select("id, pillar, question_text, requires_evidence, position")
      .eq("framework_version_id", assessment.framework_version_id)
      .order("position", { ascending: true }),
    supabase
      .from("wci_assessment_responses")
      .select("question_id, answer_text, answer_number, answer_json")
      .eq("assessment_id", assessmentId),
    supabase
      .from("wci_assessment_evidence")
      .select("id, question_id, file_name, mime_type, extracted_text")
      .eq("assessment_id", assessmentId),
  ]);

  if (questionsError) return { error: questionsError.message };
  if (responsesError) return { error: responsesError.message };
  if (evidenceError) return { error: evidenceError.message };

  const responseMap = new Map(
    (responses ?? []).map((r) => [r.question_id, r]),
  );

  const responseRows = (allQuestions ?? []).map((q) => {
    const r = responseMap.get(q.id);
    return {
      question_id: q.id,
      answer_text: r?.answer_text ?? null,
      answer_number: r?.answer_number ?? null,
      answer_json: r?.answer_json ?? null,
      wci_framework_questions: {
        id: q.id,
        pillar: q.pillar,
        question_text: q.question_text,
        requires_evidence: q.requires_evidence,
        position: q.position,
      },
    };
  });

  const mapped = mapSupabaseAssessmentToPipeline(
    org.name,
    responseRows,
    evidenceRows ?? [],
  );

  return {
    assessmentId: assessment.id,
    assessmentStatus: assessment.status,
    organizationId: org.id,
    organizationName: org.name,
    questionCount: allQuestions?.length ?? 0,
    answeredCount: responses?.length ?? 0,
    evidenceCount: evidenceRows?.length ?? 0,
    ...mapped,
  };
}

/** Pick the assessment with the most evaluation data (responses + evidence). */
export async function pickBestAssessmentId(
  supabase: SupabaseClient,
  organizationId: string,
): Promise<string | null> {
  const { data: assessments } = await supabase
    .from("wci_assessments")
    .select(
      `
      id,
      status,
      updated_at,
      responses:wci_assessment_responses ( id ),
      evidence:wci_assessment_evidence ( id )
    `,
    )
    .eq("organization_id", organizationId)
    .order("updated_at", { ascending: false });

  if (!assessments?.length) return null;

  const ranked = [...assessments].sort((a, b) => {
    const aResponses = (a.responses as { id: string }[] | null)?.length ?? 0;
    const bResponses = (b.responses as { id: string }[] | null)?.length ?? 0;
    const aEvidence = (a.evidence as { id: string }[] | null)?.length ?? 0;
    const bEvidence = (b.evidence as { id: string }[] | null)?.length ?? 0;
    const aScore = aResponses + aEvidence * 2;
    const bScore = bResponses + bEvidence * 2;
    if (bScore !== aScore) return bScore - aScore;
    return (
      new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    );
  });

  return ranked[0]?.id ?? null;
}
