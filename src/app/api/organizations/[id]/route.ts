import { NextResponse } from "next/server";
import { fetchOrganizationDetail } from "@/lib/supabase/fetch-organization";
import { loadAssessmentData } from "@/lib/supabase/load-assessment-data";
import {
  createSupabaseAdmin,
  supabaseConfigError,
} from "@/lib/supabase/server";

type RouteContext = { params: Promise<{ id: string }> };

/** Org profile + assessments + certifications. Pass ?assessmentId= to include questionnaire. */
export async function GET(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const supabase = createSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: supabaseConfigError() }, { status: 503 });
  }

  const detail = await fetchOrganizationDetail(supabase, id);
  if ("error" in detail) {
    return NextResponse.json({ error: detail.error }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const assessmentId =
    searchParams.get("assessmentId") ?? detail.recommendedAssessmentId;

  if (!assessmentId) {
    return NextResponse.json({
      ...detail,
      questionnaire: null,
    });
  }

  const belongsToOrg = detail.assessments.some((a) => a.id === assessmentId);
  if (!belongsToOrg) {
    return NextResponse.json(
      { error: "Assessment does not belong to this organization." },
      { status: 400 },
    );
  }

  const loaded = await loadAssessmentData(supabase, assessmentId);
  if ("error" in loaded) {
    return NextResponse.json({ error: loaded.error }, { status: 500 });
  }

  return NextResponse.json({
    ...detail,
    selectedAssessmentId: assessmentId,
    questionnaire: {
      assessmentId: loaded.assessmentId,
      assessmentStatus: loaded.assessmentStatus,
      questionCount: loaded.questionCount,
      answeredCount: loaded.answeredCount,
      evidenceCount: loaded.evidenceCount,
      subjectName: loaded.subjectName,
      questions: loaded.questions,
      responses: loaded.responses,
      evidenceFiles: loaded.evidenceFiles,
    },
  });
}
