import { z } from "zod";
import { PILLAR_NAMES } from "./pillars";

const confidenceSchema = z.enum(["low", "medium", "high"]);

const extractionSchema = z.object({
  pillars: z
    .array(
      z.object({
        pillar: z.enum(PILLAR_NAMES),
        evidenceBullets: z.array(z.string()),
        gapBullets: z.array(z.string()),
        unverifiedClaims: z.array(z.string()),
        contradictions: z.array(z.string()),
        confidence: confidenceSchema,
      }),
    )
    .length(7),
});

const scoringSchema = z.object({
  subjectName: z.string(),
  pillars: z
    .array(
      z.object({
        pillar: z.enum(PILLAR_NAMES),
        score: z.number().int().min(1).max(5),
        rationale: z.string(),
        evidence: z.string(),
        gap: z.string(),
        confidence: confidenceSchema,
      }),
    )
    .length(7),
  strengths: z.array(z.string()),
  gaps: z.array(z.string()),
  recommendations: z.array(z.string()),
});

export function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  const fence = /^```(?:json)?\s*([\s\S]*?)```$/i.exec(trimmed);
  return fence ? fence[1].trim() : trimmed;
}

export function parseExtractionJson(raw: string) {
  const parsed = JSON.parse(stripJsonFences(raw));
  return extractionSchema.parse(parsed);
}

export function parseScoringJson(raw: string) {
  const parsed = JSON.parse(stripJsonFences(raw));
  return scoringSchema.parse(parsed);
}

export type ParseJsonFn = (prompt: string) => Promise<string>;

export async function parseWithRetry<T>(
  prompt: string,
  complete: ParseJsonFn,
  parser: (raw: string) => T,
  retries = 1,
): Promise<T> {
  let lastError: unknown;
  let currentPrompt = prompt;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const raw = await complete(currentPrompt);
      return parser(raw);
    } catch (err) {
      lastError = err;
      currentPrompt =
        prompt +
        "\n\nIMPORTANT: Return valid JSON only. No markdown fences. No commentary.";
    }
  }
  throw lastError;
}
