import {
  resolveCountryCode,
  resolveSectorCode,
} from "@/lib/sustainability/seal-code";

export { resolveCountryCode, resolveSectorCode };

export type SupabaseOrganizationSummary = {
  id: string;
  name: string;
  country: string | null;
  industry: string | null;
  status: string;
  assessmentCount: number;
  latestAssessmentStatus: string | null;
  responseCount: number;
  evidenceCount: number;
};
