import { formatPreScoreSignalLines } from "../assessment-context";
import type { AssessmentContext } from "../types";
import {
  CANONICAL_PILLAR_RUBRIC,
  CLAIM_AND_EVIDENCE_RULES,
  PILLAR_FEW_SHOT_ANCHORS,
  PILLAR_ORDER_LIST,
} from "./v2-rubric";

export function buildExtractionPrompt(ctx: AssessmentContext): string {
  return `You are a sustainability evidence analyst. Extract facts ONLY from the supplier assessment below. Do not score yet.

Supplier: ${ctx.subjectName}
Overall answered: ${ctx.overallAnsweredPercent}% of questions

${CANONICAL_PILLAR_RUBRIC}

${CLAIM_AND_EVIDENCE_RULES}

Assessment (grouped by pillar):
${ctx.groupedAssessmentText}

Return STRICT JSON ONLY:
{
  "pillars": [
    {
      "pillar": "<exact pillar name>",
      "evidenceBullets": ["<factual bullet from answers>"],
      "gapBullets": ["<missing element>"],
      "unverifiedClaims": ["<claim not supported by answer text>"],
      "contradictions": ["<internal inconsistency or empty string array>"],
      "confidence": "low" | "medium" | "high"
    }
  ]
}

Rules:
- Exactly 7 pillars in order: ${PILLAR_ORDER_LIST}
- If no answers in a pillar: evidenceBullets=[], gapBullets=["No responses provided"], confidence="low"
- Do not invent certifications, metrics, or programs not stated in answers.`;
}

export function buildScoringPrompt(
  ctx: AssessmentContext,
  extractionJson: string,
): string {
  return `You are a sustainability assessor scoring a supplier maturity report (WCI seven-pillar / RADAR model).

Supplier: ${ctx.subjectName}

${CANONICAL_PILLAR_RUBRIC}

${PILLAR_FEW_SHOT_ANCHORS}

${CLAIM_AND_EVIDENCE_RULES}

Pre-score signals (respect these caps):
${formatPreScoreSignalLines(ctx.pillarSignals)}

Prior extraction (use as primary evidence base):
${extractionJson}

Return STRICT JSON ONLY:
{
  "subjectName": "${ctx.subjectName}",
  "pillars": [
    {
      "pillar": "<exact pillar name>",
      "score": <integer 1-5>,
      "rationale": "<short>",
      "evidence": "<from extraction, cite what was stated>",
      "gap": "<from extraction gaps>",
      "confidence": "low" | "medium" | "high"
    }
  ],
  "strengths": ["<portfolio-level>"],
  "gaps": ["<portfolio-level>"],
  "recommendations": ["<actionable, does not change scores>"]
}

Rules:
- Exactly 7 pillars in order: ${PILLAR_ORDER_LIST}
- Empty pillar → score 1
- Never exceed suggested max from pre-score signals
- recommendations must not inflate scores`;
}
