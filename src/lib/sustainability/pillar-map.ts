import { PILLAR_NAMES, type PillarName } from "./pillars";

const PILLAR_ALIASES: Record<string, PillarName> = {
  "organisational governance": "Organisational Governance",
  "organisational management": "Organisational Governance",
  governance: "Organisational Governance",
  "human rights": "Human Rights",
  "ethical work": "Ethical Work",
  "ethical work practices": "Ethical Work",
  labour: "Ethical Work",
  environment: "Environment",
  "fair business": "Fair Business",
  "fair business practices": "Fair Business",
  "fair operating practices": "Fair Business",
  "consumer concerns": "Consumer Concerns",
  "consumer issues": "Consumer Concerns",
  "social commitment": "Social Commitment",
  "community involvement": "Social Commitment",
};

export function normalizePillar(raw: string): PillarName {
  const key = raw.trim().toLowerCase();
  const mapped = PILLAR_ALIASES[key];
  if (mapped) return mapped;
  if ((PILLAR_NAMES as readonly string[]).includes(raw.trim())) {
    return raw.trim() as PillarName;
  }
  return "Organisational Governance";
}
