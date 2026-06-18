import { PILLAR_NAMES, type PillarName } from "./pillars";
import type {
  Confidence,
  PillarPreScoreSignal,
  ScoringPillar,
} from "./types";

export function applyScoreGuards(
  modelPillars: ScoringPillar[],
  signals: PillarPreScoreSignal[],
): Array<{
  pillar: PillarName;
  score: number;
  rationale: string;
  evidence: string;
  gap: string;
  confidence: Confidence;
}> {
  const modelMap = new Map(modelPillars.map((p) => [p.pillar, p]));

  return PILLAR_NAMES.map((pillar) => {
    const signal = signals.find((s) => s.pillar === pillar)!;
    const model = modelMap.get(pillar);
    const cap = signal.suggestedMaxScore;

    if (signal.flags.includes("no_answers") || !model) {
      return {
        pillar,
        score: 1,
        rationale: model?.rationale ?? "No responses provided for this pillar.",
        evidence: model?.evidence ?? "",
        gap: model?.gap ?? "No responses provided for this pillar.",
        confidence: "low" as Confidence,
      };
    }

    let score = Math.round(Math.min(5, Math.max(1, model.score)));
    score = Math.min(score, cap);
    if (signal.flags.includes("low_coverage") && score > 3) {
      score = 3;
    }
    if (signal.flags.includes("evidence_missing") && score > 3) {
      score = Math.min(score, 3);
    }

    return {
      pillar,
      score,
      rationale: model.rationale,
      evidence: model.evidence,
      gap: model.gap,
      confidence: model.confidence,
    };
  });
}
