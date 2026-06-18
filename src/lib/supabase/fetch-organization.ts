import type { SupabaseClient } from "@supabase/supabase-js";
import { pickBestAssessmentId } from "./load-assessment-data";
import {
  resolveCountryCode,
  resolveSectorCode,
} from "./org-metadata";

export type OrganizationAssessmentSummary = {
  id: string;
  status: string;
  submittedAt: string | null;
  startedAt: string | null;
  updatedAt: string;
  frameworkVersionId: string;
  frameworkName: string | null;
  programId: string | null;
  programName: string | null;
  responseCount: number;
  evidenceCount: number;
};

export type OrganizationCertificationSummary = {
  id: string;
  certId: string | null;
  outcome: string | null;
  status: string;
  handbookPercent: number | null;
  platformPercent: number | null;
  issuedAt: string | null;
  expiresAt: string | null;
  sealType: string | null;
};

export type OrganizationDetail = {
  organization: {
    id: string;
    name: string;
    country: string | null;
    industry: string | null;
    status: string;
    contactEmail: string | null;
    notes: string | null;
  };
  countryCode: number;
  sectorCode: number;
  assessments: OrganizationAssessmentSummary[];
  certifications: OrganizationCertificationSummary[];
  recommendedAssessmentId: string | null;
};

export async function fetchOrganizationDetail(
  supabase: SupabaseClient,
  organizationId: string,
): Promise<OrganizationDetail | { error: string }> {
  const { data: org, error: orgError } = await supabase
    .from("wci_organizations")
    .select("id, name, country, industry, status, contact_email, notes")
    .eq("id", organizationId)
    .single();

  if (orgError || !org) {
    return { error: orgError?.message ?? "Organization not found" };
  }

  const [
    { data: assessments, error: assessmentsError },
    { data: certifications, error: certsError },
  ] = await Promise.all([
    supabase
      .from("wci_assessments")
      .select(
        `
        id,
        status,
        submitted_at,
        started_at,
        updated_at,
        framework_version_id,
        program_id,
        framework:wci_framework_versions ( name ),
        program:wci_programs ( name ),
        responses:wci_assessment_responses ( id ),
        evidence:wci_assessment_evidence ( id )
      `,
      )
      .eq("organization_id", organizationId)
      .order("updated_at", { ascending: false }),
    supabase
      .from("wci_certifications")
      .select(
        "id, cert_id, outcome, status, handbook_percent, platform_percent, issued_at, expires_at, seal_type",
      )
      .eq("organization_id", organizationId)
      .order("issued_at", { ascending: false }),
  ]);

  if (assessmentsError) return { error: assessmentsError.message };
  if (certsError) return { error: certsError.message };

  const assessmentSummaries: OrganizationAssessmentSummary[] = (
    assessments ?? []
  ).map((a) => {
    const framework = a.framework as { name: string } | { name: string }[] | null;
    const program = a.program as { name: string } | { name: string }[] | null;
    const fw = Array.isArray(framework) ? framework[0] : framework;
    const prog = Array.isArray(program) ? program[0] : program;
    return {
      id: a.id,
      status: a.status,
      submittedAt: a.submitted_at,
      startedAt: a.started_at,
      updatedAt: a.updated_at,
      frameworkVersionId: a.framework_version_id,
      frameworkName: fw?.name ?? null,
      programId: a.program_id,
      programName: prog?.name ?? null,
      responseCount:
        (a.responses as { id: string }[] | null)?.length ?? 0,
      evidenceCount: (a.evidence as { id: string }[] | null)?.length ?? 0,
    };
  });

  const certificationSummaries: OrganizationCertificationSummary[] = (
    certifications ?? []
  ).map((c) => ({
    id: c.id,
    certId: c.cert_id,
    outcome: c.outcome,
    status: c.status,
    handbookPercent: c.handbook_percent ? Number(c.handbook_percent) : null,
    platformPercent: c.platform_percent ? Number(c.platform_percent) : null,
    issuedAt: c.issued_at,
    expiresAt: c.expires_at,
    sealType: c.seal_type,
  }));

  const recommendedAssessmentId = await pickBestAssessmentId(
    supabase,
    organizationId,
  );

  return {
    organization: {
      id: org.id,
      name: org.name,
      country: org.country,
      industry: org.industry,
      status: org.status,
      contactEmail: org.contact_email,
      notes: org.notes,
    },
    countryCode: resolveCountryCode(org.country),
    sectorCode: resolveSectorCode(org.industry),
    assessments: assessmentSummaries,
    certifications: certificationSummaries,
    recommendedAssessmentId,
  };
}
