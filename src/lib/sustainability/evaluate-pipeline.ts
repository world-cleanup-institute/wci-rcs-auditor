import { buildAssessmentContext } from "./assessment-context";
import {
  buildExtractionPrompt,
  buildScoringPrompt,
} from "./prompts/build-prompts";
import {
  parseExtractionJson,
  parseScoringJson,
  parseWithRetry,
} from "./parse-json";
import { applyScoreGuards } from "./score-guards";
import { finalizeScoringOutput } from "./scoring-wci";
import type {
  EvidenceFile,
  FrameworkQuestion,
  QuestionResponse,
  SectorProfileId,
  SustainabilityInsights,
} from "./types";

export type EvaluatePipelineInput = {
  subjectName: string;
  questions: FrameworkQuestion[];
  responses: QuestionResponse[];
  evidenceFiles: EvidenceFile[];
  profileId: SectorProfileId;
  modelId: string;
  organisationCode: number;
  countryCode: number;
  sectorCode: number;
  completeJson: (prompt: string) => Promise<string>;
  onStep?: (step: "extract" | "score" | "finalize") => void;
};

export type EvaluatePipelineResult =
  | { ok: true; insights: SustainabilityInsights; audit: EvaluateAudit }
  | { ok: false; error: string };

export type EvaluateAudit = {
  extractionPrompt: string;
  extractionRaw: string;
  scoringPrompt: string;
  scoringRaw: string;
};

export const EVAL_PIPELINE_STEPS = [
  {
    id: "extract" as const,
    label: "Review evidence",
    description: "Extract signals from questionnaire responses and evidence",
  },
  {
    id: "score" as const,
    label: "Score pillars",
    description: "Rate each ISO 26000 pillar from extracted signals",
  },
  {
    id: "finalize" as const,
    label: "Validate score",
    description: "Apply scheme rules and compute the responsibility score",
  },
];

export async function runEvaluatePipeline(
  input: EvaluatePipelineInput,
): Promise<EvaluatePipelineResult> {
  const ctx = buildAssessmentContext(
    input.subjectName,
    input.questions,
    input.responses,
    input.evidenceFiles,
  );

  if (ctx.rejected) {
    return { ok: false, error: ctx.rejected };
  }

  const extractionPrompt = buildExtractionPrompt(ctx);
  input.onStep?.("extract");

  let extractionRaw: string;
  let extraction;
  try {
    extraction = await parseWithRetry(
      extractionPrompt,
      input.completeJson,
      parseExtractionJson,
    );
    extractionRaw = JSON.stringify(extraction);
  } catch (err) {
    return {
      ok: false,
      error: `Extraction failed: ${err instanceof Error ? err.message : String(err)}`,
    };
  }

  const scoringPrompt = buildScoringPrompt(ctx, extractionRaw);
  input.onStep?.("score");

  let scoringRaw: string;
  let scoring;
  try {
    scoring = await parseWithRetry(
      scoringPrompt,
      input.completeJson,
      parseScoringJson,
    );
    scoringRaw = JSON.stringify(scoring);
  } catch (err) {
    return {
      ok: false,
      error: `Scoring failed: ${err instanceof Error ? err.message : String(err)}`,
    };
  }

  input.onStep?.("finalize");

  const guarded = applyScoreGuards(scoring.pillars, ctx.pillarSignals);
  const insights = finalizeScoringOutput({
    subjectName: input.subjectName,
    profileId: input.profileId,
    modelId: input.modelId,
    guardedPillars: guarded,
    strengths: scoring.strengths,
    gaps: scoring.gaps,
    recommendations: scoring.recommendations,
    organisationCode: input.organisationCode,
    countryCode: input.countryCode,
    sectorCode: input.sectorCode,
    coverageWarning: ctx.coverageWarning,
  });

  return {
    ok: true,
    insights,
    audit: {
      extractionPrompt,
      extractionRaw,
      scoringPrompt,
      scoringRaw,
    },
  };
}
