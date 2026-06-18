import { normalizePillar } from "./pillar-map";
import type {
  EvidenceFile,
  FrameworkQuestion,
  QuestionResponse,
} from "./types";

export type SupabaseAssessmentSummary = {
  id: string;
  status: string;
  organizationName: string;
  organizationId: string;
  responseCount: number;
  evidenceCount: number;
  updatedAt: string;
};

type DbResponseRow = {
  question_id: string;
  answer_text: string | null;
  answer_number: number | null;
  answer_json: unknown;
  wci_framework_questions: {
    id: string;
    pillar: string;
    question_text: string;
    requires_evidence: boolean;
    position: number;
  };
};

type DbEvidenceRow = {
  id: string;
  question_id: string | null;
  file_name: string;
  mime_type: string;
  extracted_text: string | null;
};

function formatAnswer(row: DbResponseRow): string | number | boolean | null {
  if (row.answer_text?.trim()) return row.answer_text.trim();
  if (row.answer_number !== null && row.answer_number !== undefined) {
    return row.answer_number;
  }
  if (row.answer_json !== null && row.answer_json !== undefined) {
    if (typeof row.answer_json === "boolean") return row.answer_json;
    if (typeof row.answer_json === "number") return row.answer_json;
    if (typeof row.answer_json === "string") return row.answer_json;
    return JSON.stringify(row.answer_json);
  }
  return null;
}

export function mapSupabaseAssessmentToPipeline(
  organizationName: string,
  responseRows: DbResponseRow[],
  evidenceRows: DbEvidenceRow[],
) {
  const evidenceByQuestion = new Map<string, string[]>();
  const evidenceFiles: EvidenceFile[] = [];

  for (const ev of evidenceRows) {
    evidenceFiles.push({
      id: ev.id,
      name: ev.file_name,
      mimeType: ev.mime_type ?? "application/octet-stream",
      extractedText: ev.extracted_text ?? "",
    });
    if (ev.question_id) {
      const list = evidenceByQuestion.get(ev.question_id) ?? [];
      list.push(ev.id);
      evidenceByQuestion.set(ev.question_id, list);
    }
  }

  const questions: FrameworkQuestion[] = [];
  const responses: QuestionResponse[] = [];

  const sorted = [...responseRows].sort(
    (a, b) =>
      (a.wci_framework_questions.position ?? 0) -
      (b.wci_framework_questions.position ?? 0),
  );

  for (const row of sorted) {
    const q = row.wci_framework_questions;
    const pillar = normalizePillar(q.pillar);
    questions.push({
      id: q.id,
      pillar,
      text: q.question_text,
      requiresEvidence: q.requires_evidence || undefined,
    });
    responses.push({
      questionId: q.id,
      answer: formatAnswer(row),
      evidenceFileIds: evidenceByQuestion.get(q.id),
    });
  }

  // Global evidence not tied to a question — attach to all responses
  const globalEvidenceIds = evidenceRows
    .filter((e) => !e.question_id)
    .map((e) => e.id);

  if (globalEvidenceIds.length > 0) {
    for (const r of responses) {
      r.evidenceFileIds = [
        ...new Set([...(r.evidenceFileIds ?? []), ...globalEvidenceIds]),
      ];
    }
  }

  return {
    subjectName: organizationName,
    questions,
    responses,
    evidenceFiles,
  };
}
