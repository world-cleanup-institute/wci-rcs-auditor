import { ORGANISATION_REGISTER } from "./seal-code";
import type { SectorProfileId } from "./types";
import { getWeightingProfile } from "./weighting-profiles";

export const SCHEME_RULES_URL = "https://rap.worldcleanup.org/scheme";

export type ScoringContext = {
  profileId: SectorProfileId;
  organisationCode: number;
  organisationLabel: string;
};

function haystack(...parts: Array<string | null | undefined>): string {
  return parts
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

/** Map program / org metadata to the published sector weighting profile. */
export function resolveWeightingProfileId(input: {
  programName?: string | null;
  frameworkName?: string | null;
  industry?: string | null;
  organisationName?: string | null;
}): SectorProfileId {
  const text = haystack(
    input.programName,
    input.frameworkName,
    input.industry,
    input.organisationName,
  );

  if (
    text.includes("bbe") ||
    text.includes("bürgerschaft") ||
    text.includes("buerger")
  ) {
    return "BBE";
  }

  if (
    text.includes("ldiw") ||
    text.includes("world cleanup") ||
    text.includes("let's do it") ||
    text.includes("lets do it") ||
    text.includes("wcd")
  ) {
    return "LDIW_WCD";
  }

  return "LDIW_WCD";
}

/** Organisation register code (Register A) for seal formatting. */
export function resolveOrganisationCode(input: {
  programName?: string | null;
  organisationName?: string | null;
}): number {
  const text = haystack(input.programName, input.organisationName);

  if (
    text.includes("bbe") ||
    text.includes("bürgerschaft") ||
    text.includes("buerger")
  ) {
    return 2;
  }

  return 1;
}

export function resolveScoringContext(input: {
  programName?: string | null;
  frameworkName?: string | null;
  industry?: string | null;
  organisationName?: string | null;
}): ScoringContext {
  const profileId = resolveWeightingProfileId(input);
  const organisationCode = resolveOrganisationCode(input);
  return {
    profileId,
    organisationCode,
    organisationLabel:
      ORGANISATION_REGISTER[organisationCode] ?? `Organisation ${organisationCode}`,
  };
}

export function getProfileSummaryLabel(profileId: SectorProfileId): string {
  const profile = getWeightingProfile(profileId);
  return `${profile.label} · ${profile.version} (${profile.status})`;
}
