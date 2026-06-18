import type { PillarName } from "./pillars";

export type Confidence = "low" | "medium" | "high";

export type SectorProfileId = "LDIW_WCD" | "BBE" | "DEFAULT_EQUAL";

export type CertificationStatus =
  | "certified"
  | "not_certified"
  | "in_progress";

export type FrameworkQuestion = {
  id: string;
  pillar: PillarName;
  text: string;
  requiresEvidence?: boolean;
  answerType?: "text" | "number" | "boolean" | "file";
};

export type QuestionResponse = {
  questionId: string;
  answer: string | number | boolean | null;
  evidenceFileIds?: string[];
};

export type EvidenceFile = {
  id: string;
  name: string;
  mimeType: string;
  extractedText: string;
};

export type PillarPreScoreSignal = {
  pillar: PillarName;
  answeredCount: number;
  totalCount: number;
  flags: Array<"no_answers" | "low_coverage" | "evidence_missing">;
  suggestedMaxScore: number;
  coverageLine: string;
};

export type ExtractionPillar = {
  pillar: PillarName;
  evidenceBullets: string[];
  gapBullets: string[];
  unverifiedClaims: string[];
  contradictions: string[];
  confidence: Confidence;
};

export type ExtractionResult = {
  pillars: ExtractionPillar[];
};

export type ScoringPillar = {
  pillar: PillarName;
  score: number;
  rationale: string;
  evidence: string;
  gap: string;
  confidence: Confidence;
};

export type ScoringResult = {
  subjectName: string;
  pillars: ScoringPillar[];
  strengths: string[];
  gaps: string[];
  recommendations: string[];
};

export type PillarInsight = {
  pillar: PillarName;
  /** Maturity score 1–5 from the model (after guards). */
  score: number;
  /** Mapped 0–100 sub-score. */
  subScore: number;
  /** Weight % for the selected sector profile. */
  weight: number;
  /** subScore × weight / 100 */
  contribution: number;
  rationale: string;
  evidence: string;
  gap: string;
  confidence: Confidence;
};

export type SustainabilityInsights = {
  subjectName: string;
  promptVersion: string;
  weightingProfileId: SectorProfileId;
  weightingProfileVersion: string;
  modelId: string;
  pillars: PillarInsight[];
  /** Weighted 0–100 WCI Responsibility Score. */
  wciResponsibilityScore: number;
  /** @deprecated Use wciResponsibilityScore — sum of raw 1–5 scores for audit. */
  totalRawScore: number;
  certificationStatus: CertificationStatus;
  sealId: string | null;
  organisationCode: number;
  countryCode: number;
  sectorCode: number;
  strengths: string[];
  gaps: string[];
  recommendations: string[];
  coverageWarning?: string;
};

export type AssessmentContext = {
  subjectName: string;
  overallAnsweredPercent: number;
  groupedAssessmentText: string;
  pillarSignals: PillarPreScoreSignal[];
  rejected?: string;
  coverageWarning?: string;
};
