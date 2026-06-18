import { NextResponse } from "next/server";
import type { SupabaseOrganizationSummary } from "@/lib/supabase/org-metadata";
import {
  createSupabaseAdmin,
  supabaseConfigError,
} from "@/lib/supabase/server";

export async function GET() {
  const supabase = createSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: supabaseConfigError() }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("wci_organizations")
    .select(
      `
      id,
      name,
      country,
      industry,
      status,
      updated_at,
      assessments:wci_assessments (
        id,
        status,
        updated_at,
        responses:wci_assessment_responses ( id ),
        evidence:wci_assessment_evidence ( id )
      )
    `,
    )
    .order("name", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const organizations: SupabaseOrganizationSummary[] = (data ?? []).map(
    (org) => {
      const assessments =
        (org.assessments as Array<{
          id: string;
          status: string;
          updated_at: string;
          responses: { id: string }[] | null;
          evidence: { id: string }[] | null;
        }> | null) ?? [];

      let totalResponses = 0;
      let totalEvidence = 0;
      let bestStatus: string | null = null;
      let bestScore = -1;

      for (const a of assessments) {
        const rCount = a.responses?.length ?? 0;
        const eCount = a.evidence?.length ?? 0;
        totalResponses += rCount;
        totalEvidence += eCount;
        const score = rCount + eCount * 2;
        if (score > bestScore) {
          bestScore = score;
          bestStatus = a.status;
        }
      }

      return {
        id: org.id,
        name: org.name,
        country: org.country,
        industry: org.industry,
        status: org.status,
        assessmentCount: assessments.length,
        latestAssessmentStatus: bestStatus,
        responseCount: totalResponses,
        evidenceCount: totalEvidence,
      };
    },
  );

  return NextResponse.json({ organizations });
}
