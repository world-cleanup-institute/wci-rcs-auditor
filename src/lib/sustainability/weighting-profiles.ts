import type { PillarName } from "./pillars";
import type { SectorProfileId } from "./types";

export type RelevanceTier = "core" | "high" | "moderate" | "baseline";

export type PillarWeightMeta = {
  pillar: PillarName;
  isoSubject: string;
  relevance: RelevanceTier;
  rationale: string;
  /** NGO profile reframing for Consumer Concerns, when applicable. */
  consumerReframe?: string;
};

export type WeightingProfile = {
  id: SectorProfileId;
  version: string;
  label: string;
  description: string;
  sectorType: string;
  status: "draft" | "ratified";
  statusNote: string;
  schemeRulesUrl: string;
  weights: Record<PillarName, number>;
  pillarMeta: PillarWeightMeta[];
};

const SCHEME_URL = "https://rap.worldcleanup.org/scheme";

const LDIW_PILLAR_META: PillarWeightMeta[] = [
  {
    pillar: "Environment",
    isoSubject: "The environment",
    relevance: "core",
    rationale:
      "A waste-free world is the statutory purpose of Let's Do It World. Cleanups, waste prevention, and circular-economy principles are the substance of the mission — not a side effect.",
  },
  {
    pillar: "Social Commitment",
    isoSubject: "Community involvement and development",
    relevance: "core",
    rationale:
      "LDIW mobilises tens of millions of volunteers across 190+ countries on World Cleanup Day. Civic mobilisation and community education are the engine of the movement.",
  },
  {
    pillar: "Organisational Governance",
    isoSubject: "Organizational governance",
    relevance: "core",
    rationale:
      "A global network of country-level leaders with UN-level visibility depends on accountability, transparency, and consistent stewardship across the franchise-like network.",
  },
  {
    pillar: "Human Rights",
    isoSubject: "Human rights",
    relevance: "high",
    rationale:
      "A movement spanning 190+ countries depends on inclusion, non-discrimination, accessible participation, and the safety and dignity of volunteers in the field.",
  },
  {
    pillar: "Ethical Work",
    isoSubject: "Labour practices",
    relevance: "high",
    rationale:
      "Beyond a small employed core, LDIW relies on a very large volunteer base. Fair conditions, health and safety, and duty of care for volunteers are material.",
  },
  {
    pillar: "Fair Business",
    isoSubject: "Fair operating practices",
    relevance: "moderate",
    rationale:
      "Sponsorships, partnerships, and international funding require anti-corruption and transparent fund handling — but there are no commercial supply chains.",
  },
  {
    pillar: "Consumer Concerns",
    isoSubject: "Consumer issues",
    relevance: "baseline",
    rationale:
      "LDIW has no consumers or products. The pillar is reframed as participants and stakeholders.",
    consumerReframe:
      "Assess fair information, volunteer data protection, and accessible, non-misleading public communication.",
  },
];

const BBE_PILLAR_META: PillarWeightMeta[] = [
  {
    pillar: "Organisational Governance",
    isoSubject: "Organizational governance",
    relevance: "core",
    rationale:
      "A trisectoral civil-society network requires strong governance to coordinate members across business, government, and civic sectors.",
  },
  {
    pillar: "Social Commitment",
    isoSubject: "Community involvement and development",
    relevance: "core",
    rationale:
      "Community engagement and civic participation are central to the BBE network's mission.",
  },
  {
    pillar: "Human Rights",
    isoSubject: "Human rights",
    relevance: "high",
    rationale:
      "Inclusive participation and non-discrimination across member organisations are structurally important.",
  },
  {
    pillar: "Ethical Work",
    isoSubject: "Labour practices",
    relevance: "high",
    rationale:
      "Fair treatment of staff and volunteers across the network carries above-baseline weight.",
  },
  {
    pillar: "Fair Business",
    isoSubject: "Fair operating practices",
    relevance: "moderate",
    rationale:
      "Partnerships with business members require integrity, transparency, and fair operating practices.",
  },
  {
    pillar: "Environment",
    isoSubject: "The environment",
    relevance: "moderate",
    rationale:
      "Environmental practice matters for members but is not the primary mission driver for this profile.",
  },
  {
    pillar: "Consumer Concerns",
    isoSubject: "Consumer issues",
    relevance: "baseline",
    rationale:
      "Limited direct consumer interface; assessed at baseline with a non-zero floor.",
  },
];

function metaWithWeights(
  meta: PillarWeightMeta[],
  weights: Record<PillarName, number>,
): PillarWeightMeta[] {
  return [...meta].sort(
    (a, b) => weights[b.pillar] - weights[a.pillar],
  );
}

/** LDIW / WCD — environment-centred (draft v1.0). */
export const LDIW_WCD_PROFILE: WeightingProfile = {
  id: "LDIW_WCD",
  version: "v1.0",
  label: "LDIW / WCD",
  sectorType:
    "Global environmental & civic-mobilisation NGO (Let's Do It World · World Cleanup Day)",
  description:
    "Responsibility is concentrated in the environmental mission and societal mobilisation, with strong governance demands from the global network.",
  status: "draft",
  statusNote:
    "Draft v1.0 for the Responsibility Certification Advisory Board. Final values are ratified with the published scheme rules.",
  schemeRulesUrl: SCHEME_URL,
  weights: {
    "Organisational Governance": 18,
    "Human Rights": 14,
    "Ethical Work": 11,
    Environment: 22,
    "Fair Business": 8,
    "Consumer Concerns": 5,
    "Social Commitment": 22,
  },
  pillarMeta: metaWithWeights(LDIW_PILLAR_META, {
    "Organisational Governance": 18,
    "Human Rights": 14,
    "Ethical Work": 11,
    Environment: 22,
    "Fair Business": 8,
    "Consumer Concerns": 5,
    "Social Commitment": 22,
  }),
};

/** BBE — governance-centred civil-society network (draft v1.0). */
export const BBE_PROFILE: WeightingProfile = {
  id: "BBE",
  version: "v1.0",
  label: "BBE",
  sectorType: "Trisectoral civil-society network (Bundesnetzwerk Bürgerschaftliches Engagement)",
  description:
    "Governance and social commitment carry the highest weights for this civil-society network profile.",
  status: "draft",
  statusNote:
    "Draft v1.0 sector profile. Ratified values are published in the WCI scheme rules.",
  schemeRulesUrl: SCHEME_URL,
  weights: {
    "Organisational Governance": 22,
    "Human Rights": 16,
    "Ethical Work": 13,
    Environment: 9,
    "Fair Business": 12,
    "Consumer Concerns": 6,
    "Social Commitment": 22,
  },
  pillarMeta: metaWithWeights(BBE_PILLAR_META, {
    "Organisational Governance": 22,
    "Human Rights": 16,
    "Ethical Work": 13,
    Environment: 9,
    "Fair Business": 12,
    "Consumer Concerns": 6,
    "Social Commitment": 22,
  }),
};

/** Equal weights fallback when no sector profile is selected. */
export const DEFAULT_EQUAL_PROFILE: WeightingProfile = {
  id: "DEFAULT_EQUAL",
  version: "v1.0",
  label: "Equal weights",
  sectorType: "Generic fallback",
  description: "Uniform 1/7 weighting — not used for official WCI certification.",
  status: "draft",
  statusNote: "Internal fallback only; not a published certification profile.",
  schemeRulesUrl: SCHEME_URL,
  weights: {
    "Organisational Governance": 14.29,
    "Human Rights": 14.29,
    "Ethical Work": 14.29,
    Environment: 14.29,
    "Fair Business": 14.29,
    "Consumer Concerns": 14.26,
    "Social Commitment": 14.29,
  },
  pillarMeta: [],
};

export const WEIGHTING_PROFILES: Record<SectorProfileId, WeightingProfile> = {
  LDIW_WCD: LDIW_WCD_PROFILE,
  BBE: BBE_PROFILE,
  DEFAULT_EQUAL: DEFAULT_EQUAL_PROFILE,
};

export function getWeightingProfile(id: SectorProfileId): WeightingProfile {
  return WEIGHTING_PROFILES[id];
}

export const RELEVANCE_LABELS: Record<RelevanceTier, string> = {
  core: "Core",
  high: "High",
  moderate: "Moderate",
  baseline: "Baseline",
};
