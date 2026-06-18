import { normalizePillar } from "./pillar-map";
import type { FrameworkQuestion, QuestionResponse } from "./types";

export type ParsedQuestionnaire = {
  subjectName?: string;
  questions: FrameworkQuestion[];
  responses: QuestionResponse[];
};

function parseBool(value: unknown): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    return ["true", "yes", "1"].includes(value.trim().toLowerCase());
  }
  return false;
}

type JsonRow = {
  id?: string;
  pillar?: string;
  question?: string;
  text?: string;
  answer?: string | number | boolean | null;
  response?: string | number | boolean | null;
  requiresEvidence?: boolean;
  requires_evidence?: boolean;
};

function rowToEntry(row: JsonRow, index: number) {
  const id = row.id?.trim() || `q-${index + 1}`;
  const pillar = normalizePillar(row.pillar ?? "");
  const text = (row.question ?? row.text ?? "").trim();
  if (!text) return null;

  const answer = row.answer ?? row.response ?? null;
  const requiresEvidence = parseBool(
    row.requiresEvidence ?? row.requires_evidence,
  );

  const question: FrameworkQuestion = {
    id,
    pillar,
    text,
    requiresEvidence: requiresEvidence || undefined,
  };
  const response: QuestionResponse = {
    questionId: id,
    answer:
      answer === "" || answer === undefined
        ? null
        : (answer as string | number | boolean),
  };
  return { question, response };
}

function parseJsonQuestionnaire(raw: string): ParsedQuestionnaire {
  const data = JSON.parse(raw) as {
    subjectName?: string;
    subject?: string;
    organisation?: string;
    questions?: JsonRow[];
    responses?: JsonRow[];
    items?: JsonRow[];
  };

  const subjectName =
    data.subjectName ?? data.subject ?? data.organisation ?? undefined;

  const rows = data.responses ?? data.questions ?? data.items ?? data;
  if (!Array.isArray(rows)) {
    throw new Error(
      "JSON must be an array or contain a responses/questions/items array.",
    );
  }

  const questions: FrameworkQuestion[] = [];
  const responses: QuestionResponse[] = [];

  rows.forEach((row, i) => {
    const entry = rowToEntry(row, i);
    if (entry) {
      questions.push(entry.question);
      responses.push(entry.response);
    }
  });

  if (questions.length === 0) {
    throw new Error("No valid questions found in the file.");
  }

  return { subjectName, questions, responses };
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseCsvQuestionnaire(raw: string): ParsedQuestionnaire {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    throw new Error("CSV must have a header row and at least one data row.");
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const col = (name: string) => headers.indexOf(name);

  const idIdx = col("id");
  const pillarIdx = col("pillar");
  const questionIdx = col("question") !== -1 ? col("question") : col("text");
  const answerIdx =
    col("answer") !== -1 ? col("answer") : col("response");
  const evidenceIdx =
    col("requiresevidence") !== -1
      ? col("requiresevidence")
      : col("requires_evidence");

  if (pillarIdx === -1 || questionIdx === -1) {
    throw new Error('CSV must include "pillar" and "question" columns.');
  }

  const questions: FrameworkQuestion[] = [];
  const responses: QuestionResponse[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i]);
    const row: JsonRow = {
      id: idIdx !== -1 ? cells[idIdx] : undefined,
      pillar: cells[pillarIdx],
      question: cells[questionIdx],
      answer: answerIdx !== -1 ? cells[answerIdx] : null,
      requiresEvidence:
        evidenceIdx !== -1 ? parseBool(cells[evidenceIdx]) : false,
    };
    const entry = rowToEntry(row, i - 1);
    if (entry) {
      questions.push(entry.question);
      responses.push(entry.response);
    }
  }

  if (questions.length === 0) {
    throw new Error("No valid questions found in CSV.");
  }

  return { questions, responses };
}

export async function parseQuestionnaireFile(
  file: File,
): Promise<ParsedQuestionnaire> {
  const name = file.name.toLowerCase();
  const text = await file.text();

  if (name.endsWith(".json")) {
    return parseJsonQuestionnaire(text);
  }
  if (name.endsWith(".csv")) {
    return parseCsvQuestionnaire(text);
  }

  // Try JSON first, then CSV
  try {
    return parseJsonQuestionnaire(text);
  } catch {
    return parseCsvQuestionnaire(text);
  }
}
