import { NextResponse } from "next/server";
import { loadAssessmentData } from "@/lib/supabase/load-assessment-data";
import {
  createSupabaseAdmin,
  supabaseConfigError,
} from "@/lib/supabase/server";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const supabase = createSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: supabaseConfigError() }, { status: 503 });
  }

  const loaded = await loadAssessmentData(supabase, id);
  if ("error" in loaded) {
    return NextResponse.json({ error: loaded.error }, { status: 404 });
  }

  return NextResponse.json({
    assessmentId: loaded.assessmentId,
    status: loaded.assessmentStatus,
    organizationId: loaded.organizationId,
    organizationName: loaded.organizationName,
    questionCount: loaded.questionCount,
    answeredCount: loaded.answeredCount,
    evidenceCount: loaded.evidenceCount,
    subjectName: loaded.subjectName,
    questions: loaded.questions,
    responses: loaded.responses,
    evidenceFiles: loaded.evidenceFiles,
  });
}
