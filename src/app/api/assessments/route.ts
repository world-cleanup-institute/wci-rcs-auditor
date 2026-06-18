import { NextResponse } from "next/server";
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
    .from("wci_assessments")
    .select(
      `
      id,
      status,
      updated_at,
      organization:wci_organizations!organization_id ( id, name ),
      responses:wci_assessment_responses ( id ),
      evidence:wci_assessment_evidence ( id )
    `,
    )
    .order("updated_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const assessments = (data ?? []).map((row) => {
    const orgRaw = row.organization as
      | { id: string; name: string }
      | { id: string; name: string }[]
      | null;
    const org = Array.isArray(orgRaw) ? orgRaw[0] : orgRaw;
    const responses = row.responses as { id: string }[] | null;
    const evidence = row.evidence as { id: string }[] | null;
    return {
      id: row.id,
      status: row.status,
      organizationName: org?.name ?? "Unknown",
      organizationId: org?.id ?? "",
      responseCount: responses?.length ?? 0,
      evidenceCount: evidence?.length ?? 0,
      updatedAt: row.updated_at,
    };
  });

  return NextResponse.json({ assessments });
}
