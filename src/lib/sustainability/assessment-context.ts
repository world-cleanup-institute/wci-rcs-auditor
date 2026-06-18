import { PILLAR_NAMES, type PillarName } from "./pillars";
import type {
  AssessmentContext,
  EvidenceFile,
  FrameworkQuestion,
  PillarPreScoreSignal,
  QuestionResponse,
} from "./types";

const NO_ANSWER = "(no answer provided)";

function formatAnswer(value: QuestionResponse["answer"]): string {
  if (value === null || value === undefined || value === "") return NO_ANSWER;
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value).trim() || NO_ANSWER;
}

function isAnswered(value: QuestionResponse["answer"]): boolean {
  const text = formatAnswer(value);
  return text !== NO_ANSWER;
}

export function computePreScoreSignals(
  questions: FrameworkQuestion[],
  responses: Map<string, QuestionResponse>,
): PillarPreScoreSignal[] {
  return PILLAR_NAMES.map((pillar) => {
    const pillarQs = questions.filter((q) => q.pillar === pillar);
    const totalCount = pillarQs.length;
    let answeredCount = 0;
    let evidenceMissing = false;

    for (const q of pillarQs) {
      const r = responses.get(q.id);
      if (r && isAnswered(r.answer)) answeredCount++;
      if (q.requiresEvidence) {
        const hasEvidence =
          (r?.evidenceFileIds?.length ?? 0) > 0 ||
          (r &&
            isAnswered(r.answer) &&
            String(r.answer).length > 20);
        if (!hasEvidence && r && isAnswered(r.answer)) {
          evidenceMissing = true;
        }
      }
    }

    const flags: PillarPreScoreSignal["flags"] = [];
    let suggestedMaxScore = 5;

    if (totalCount === 0 || answeredCount === 0) {
      flags.push("no_answers");
      suggestedMaxScore = 1;
    } else if (answeredCount / totalCount < 0.5) {
      flags.push("low_coverage");
      suggestedMaxScore = 3;
    }

    if (evidenceMissing) {
      flags.push("evidence_missing");
      suggestedMaxScore = Math.min(suggestedMaxScore, 3);
    }

    const coverageLine = `${answeredCount}/${totalCount} answered; suggested max ≤ ${suggestedMaxScore}`;

    return {
      pillar,
      answeredCount,
      totalCount,
      flags,
      suggestedMaxScore,
      coverageLine,
    };
  });
}

function buildPillarBlock(
  pillar: PillarName,
  questions: FrameworkQuestion[],
  responses: Map<string, QuestionResponse>,
  evidenceFiles: Map<string, EvidenceFile>,
  signal: PillarPreScoreSignal,
): string {
  const lines: string[] = [
    `### ${pillar}`,
    `[Coverage: ${signal.coverageLine}]`,
    "",
  ];

  const pillarQs = questions.filter((q) => q.pillar === pillar);
  pillarQs.forEach((q, i) => {
    const r = responses.get(q.id);
    const answer = formatAnswer(r?.answer ?? null);
    const tags: string[] = [];
    if (q.requiresEvidence) tags.push("Evidence requested");
    if ((r?.evidenceFileIds?.length ?? 0) > 0)
      tags.push("Evidence file(s) attached");
    if (q.answerType === "file") tags.push("File upload field");
    const tagStr = tags.length ? ` [${tags.join("; ")}]` : "";

    lines.push(`Q${i + 1}${tagStr}: ${q.text}`);
    lines.push(`A${i + 1}: ${answer}`);

    const snippets: string[] = [];
    for (const fileId of r?.evidenceFileIds ?? []) {
      const file = evidenceFiles.get(fileId);
      if (!file) continue;
      if (file.extractedText) {
        snippets.push(
          `[Snippet] ${file.name} (${file.mimeType})\n${file.extractedText.slice(0, 2400)}`,
        );
      } else {
        snippets.push(
          `Uploaded: ${file.name} — no extracted text`,
        );
      }
    }
    if (snippets.length) {
      lines.push("");
      lines.push("[Evidence attachments]");
      lines.push(...snippets);
    }
    lines.push("");
  });

  return lines.join("\n");
}

export function buildAssessmentContext(
  subjectName: string,
  questions: FrameworkQuestion[],
  responses: QuestionResponse[],
  evidenceFiles: EvidenceFile[],
): AssessmentContext {
  const responseMap = new Map(responses.map((r) => [r.questionId, r]));
  const evidenceMap = new Map(evidenceFiles.map((f) => [f.id, f]));

  const totalQuestions = questions.length;
  const answeredCount = questions.filter((q) => {
    const r = responseMap.get(q.id);
    return r && isAnswered(r.answer);
  }).length;

  const overallAnsweredPercent =
    totalQuestions === 0
      ? 0
      : Math.round((answeredCount / totalQuestions) * 1000) / 10;

  if (answeredCount === 0) {
    return {
      subjectName,
      overallAnsweredPercent,
      groupedAssessmentText: "",
      pillarSignals: computePreScoreSignals(questions, responseMap),
      rejected: "Every question is unanswered. Provide at least some responses before evaluating.",
    };
  }

  if (overallAnsweredPercent < 15) {
    return {
      subjectName,
      overallAnsweredPercent,
      groupedAssessmentText: "",
      pillarSignals: computePreScoreSignals(questions, responseMap),
      rejected: `Overall coverage is ${overallAnsweredPercent}% (minimum 15% required).`,
    };
  }

  const pillarSignals = computePreScoreSignals(questions, responseMap);
  const blocks = PILLAR_NAMES.map((pillar) => {
    const signal = pillarSignals.find((s) => s.pillar === pillar)!;
    return buildPillarBlock(
      pillar,
      questions,
      responseMap,
      evidenceMap,
      signal,
    );
  });

  const coverageWarning =
    overallAnsweredPercent < 30
      ? `Low overall coverage (${overallAnsweredPercent}%). Scores may be unreliable.`
      : undefined;

  return {
    subjectName,
    overallAnsweredPercent,
    groupedAssessmentText: blocks.join("\n"),
    pillarSignals,
    coverageWarning,
  };
}

export function formatPreScoreSignalLines(signals: PillarPreScoreSignal[]): string {
  return signals.map((s) => `- ${s.pillar}: ${s.coverageLine}`).join("\n");
}
