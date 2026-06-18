import { CERTIFICATION_THRESHOLD } from "@/lib/sustainability/pillars";
import type { SustainabilityInsights } from "@/lib/sustainability/types";

export const MODEL_LOAD_TIPS = [
  "Weights download once — later loads use your browser cache.",
  "Scoring runs on-device. Questionnaire data is not sent to a cloud API.",
  "Larger models tend to score more consistently across all seven pillars.",
  "WebGPU acceleration speeds inference when your browser supports it.",
] as const;

export const ORG_LOAD_TIPS = [
  "Pulling profile, certifications, assessments, and questionnaire responses.",
  "Recommended assessments are pre-selected when available.",
  "Evidence files attached to responses are included in the scoring context.",
  "Switch assessments to compare programs without leaving this page.",
] as const;

export const EVAL_EXTRACT_TIPS = [
  "Matching questionnaire answers to ISO 26000 pillar themes.",
  "Cross-referencing uploaded evidence with self-reported responses.",
  "Flagging gaps where evidence is thin or contradictory.",
  "Building an evidence summary the scoring model will use next.",
] as const;

export const EVAL_SCORE_TIPS = [
  "Rating maturity on a 1–5 scale for each of the seven pillars.",
  "Applying sector weighting from the active WCI profile.",
  "Checking confidence levels against response coverage.",
  "Computing pillar contributions toward the responsibility score.",
] as const;

export const CHAT_STARTER_PROMPTS = [
  "What does the WCI Responsibility Score measure?",
  "How is pillar maturity different from the overall score?",
  "What evidence strengthens a governance rating?",
] as const;

export type CompletionTone = "success" | "progress" | "neutral";

export function getEvaluationCompleteCopy(insights: SustainabilityInsights): {
  title: string;
  detail: string;
  tone: CompletionTone;
} {
  const score = insights.wciResponsibilityScore;
  const certified = insights.certificationStatus === "certified";
  const gap = CERTIFICATION_THRESHOLD - score;

  if (certified) {
    return {
      title: "Provisional score meets the certification threshold",
      detail: `${score}% crosses the ${CERTIFICATION_THRESHOLD}% bar. Independent third-party verification is still required before a formal certification decision.`,
      tone: "success",
    };
  }

  if (gap > 0 && gap <= 5) {
    return {
      title: `${gap.toFixed(1)} points from the certification threshold`,
      detail: `At ${score}%, targeted improvements to the gaps below could shift the provisional outcome above ${CERTIFICATION_THRESHOLD}%.`,
      tone: "progress",
    };
  }

  const topGap = insights.gaps[0];
  return {
    title: "Provisional evaluation complete",
    detail: topGap
      ? `Score: ${score}%. Priority area from this assessment: ${topGap}`
      : `Score: ${score}%. Review the pillar breakdown and recommendations below.`,
    tone: "neutral",
  };
}
