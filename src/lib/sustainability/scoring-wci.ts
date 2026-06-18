import { CERTIFICATION_THRESHOLD } from "./pillars";
import type { PillarName } from "./pillars";
import { formatSealId, isCertified } from "./seal-code";
import type {
  CertificationStatus,
  Confidence,
  PillarInsight,
  ScoringPillar,
  SectorProfileId,
} from "./types";
import { getWeightingProfile } from "./weighting-profiles";

export function maturityToSubScore(score1to5: number): number {
  const clamped = Math.min(5, Math.max(1, score1to5));
  return Math.round((clamped / 5) * 1000) / 10;
}

export function computeWeightedScore(
  pillarScores: Array<{ pillar: PillarName; subScore: number }>,
  profileId: SectorProfileId,
): number {
  const profile = getWeightingProfile(profileId);
  let total = 0;
  for (const row of pillarScores) {
    total += row.subScore * (profile.weights[row.pillar] / 100);
  }
  return Math.round(total * 100) / 100;
}

export function buildPillarInsights(
  guarded: Array<{
    pillar: PillarName;
    score: number;
    rationale: string;
    evidence: string;
    gap: string;
    confidence: Confidence;
  }>,
  profileId: SectorProfileId,
): PillarInsight[] {
  const profile = getWeightingProfile(profileId);
  return guarded.map((row) => {
    const subScore = maturityToSubScore(row.score);
    const weight = profile.weights[row.pillar];
    const contribution = Math.round(subScore * weight) / 100;
    return {
      pillar: row.pillar,
      score: row.score,
      subScore,
      weight,
      contribution,
      rationale: row.rationale,
      evidence: row.evidence,
      gap: row.gap,
      confidence: row.confidence,
    };
  });
}

export function resolveCertificationStatus(
  wciResponsibilityScore: number,
  inProgress = false,
): CertificationStatus {
  if (inProgress) return "in_progress";
  return isCertified(wciResponsibilityScore) ? "certified" : "not_certified";
}

export type FinalizeInput = {
  subjectName: string;
  profileId: SectorProfileId;
  modelId: string;
  guardedPillars: Array<{
    pillar: PillarName;
    score: number;
    rationale: string;
    evidence: string;
    gap: string;
    confidence: Confidence;
  }>;
  strengths: string[];
  gaps: string[];
  recommendations: string[];
  organisationCode: number;
  countryCode: number;
  sectorCode: number;
  coverageWarning?: string;
};

export function finalizeScoringOutput(input: FinalizeInput) {
  const pillars = buildPillarInsights(input.guardedPillars, input.profileId);
  const wciResponsibilityScore = computeWeightedScore(
    pillars.map((p) => ({ pillar: p.pillar, subScore: p.subScore })),
    input.profileId,
  );
  const certified = isCertified(wciResponsibilityScore);
  const profile = getWeightingProfile(input.profileId);

  return {
    subjectName: input.subjectName,
    promptVersion: "v2",
    weightingProfileId: input.profileId,
    weightingProfileVersion: profile.version,
    modelId: input.modelId,
    pillars,
    wciResponsibilityScore,
    totalRawScore: pillars.reduce((s, p) => s + p.score, 0),
    certificationStatus: resolveCertificationStatus(wciResponsibilityScore),
    sealId: certified
      ? formatSealId({
          organisationCode: input.organisationCode,
          countryCode: input.countryCode,
          sectorCode: input.sectorCode,
          wciResponsibilityScore,
        })
      : null,
    organisationCode: input.organisationCode,
    countryCode: input.countryCode,
    sectorCode: input.sectorCode,
    strengths: input.strengths,
    gaps: input.gaps,
    recommendations: input.recommendations,
    coverageWarning: input.coverageWarning,
  };
}

export { CERTIFICATION_THRESHOLD };
