/** Canonical WCI / ISO 26000 pillar names — order is fixed for prompts and output. */
export const PILLAR_NAMES = [
  "Organisational Governance",
  "Human Rights",
  "Ethical Work",
  "Environment",
  "Fair Business",
  "Consumer Concerns",
  "Social Commitment",
] as const;

export type PillarName = (typeof PILLAR_NAMES)[number];

export const CERTIFICATION_THRESHOLD = 65;
