import { SAMPLE_QUESTIONS } from "@/lib/sustainability/sample-questions";
import type {
  EvidenceFile,
  FrameworkQuestion,
  QuestionResponse,
} from "@/lib/sustainability/types";
import type {
  OrganizationAssessmentSummary,
  OrganizationCertificationSummary,
  OrganizationDetail,
} from "@/lib/supabase/fetch-organization";
import type { SupabaseOrganizationSummary } from "@/lib/supabase/org-metadata";

export const DEMO_ORG_ID = "demo-greenbridge-alliance";
export const DEMO_ASSESSMENT_ID = "demo-assessment-2025";

export const DEMO_ORG_SUMMARY: SupabaseOrganizationSummary = {
  id: DEMO_ORG_ID,
  name: "GreenBridge Alliance (Demo)",
  country: "Germany",
  industry: "Civil society",
  status: "active",
  assessmentCount: 1,
  latestAssessmentStatus: "submitted",
  responseCount: SAMPLE_QUESTIONS.length,
  evidenceCount: 6,
};

const DEMO_RESPONSES: Record<string, string> = {
  "og-1":
    "Board-approved sustainability charter with quarterly ESG committee reporting to the executive team.",
  "og-2":
    "Annual impact report published since 2019 with KPI dashboard shared with members.",
  "og-3": "Yes — sustainability targets are embedded in the 2024–2027 strategic plan.",
  "hr-1":
    "Code of conduct covers staff, volunteers, and partner organisations; annual refresher training.",
  "hr-2":
    "Accessibility audits on all public programmes; grievance channel with 48-hour acknowledgement SLA.",
  "hr-3": "Due diligence checklist applied to new country programmes; last review Q4 2025.",
  "ew-1":
    "ISO 45001-aligned health and safety policy; volunteer insurance in all operating countries.",
  "ew-2": "Anti-bribery policy, whistleblower hotline, and gift register maintained by compliance lead.",
  "ew-3": "Mandatory ethics e-learning for staff; facilitator-led workshops for volunteer leads.",
  "env-1":
    "Environmental management plan covers offices, events, and field logistics with annual review.",
  "env-2":
    "Tracks energy, travel, event waste, and water across 12 country offices; targets set for 2030.",
  "env-3":
    "Remote-first policy reduced flights 34% YoY; renewable electricity at 3 of 5 owned sites.",
  "env-4":
    "Scope 1+2 inventoried 2024; Scope 3 travel and events estimated; 30% reduction target by 2030.",
  "fb-1":
    "Open tender for contracts above €25k; supplier sustainability questionnaire required.",
  "fb-2":
    "Dual approval on grants; external audit of flagship programme every two years.",
  "fb-3":
    "Donor reports published annually with programme-level spend breakdown.",
  "cc-1":
    "GDPR-compliant CRM; privacy notices in 5 languages; DPIA for youth programmes.",
  "cc-2":
    "Communications style guide prohibits greenwashing; claims reviewed by programme leads.",
  "sc-1":
    "Mobilised 14,200 volunteers across 9 countries in 2025 community climate weeks.",
  "sc-2":
    "Citizen science curriculum delivered to 380 schools; open-licensed materials.",
  "sc-3":
    "Outcome framework tracks reach, retention, and self-reported behaviour change annually.",
  "sc-4":
    "Volunteer mobilisation spans DE, PL, ES, IT, NL with monthly local chapter meetups.",
};

const DEMO_EVIDENCE: EvidenceFile[] = [
  {
    id: "ev-1",
    name: "2025-annual-impact-report.pdf",
    mimeType: "application/pdf",
    extractedText:
      "Impact report covering governance, volunteer reach, and Scope 1+2 emissions baseline.",
  },
  {
    id: "ev-2",
    name: "environmental-management-plan.pdf",
    mimeType: "application/pdf",
    extractedText:
      "Environmental targets, waste diversion metrics, and renewable energy procurement.",
  },
  {
    id: "ev-3",
    name: "human-rights-due-diligence-summary.pdf",
    mimeType: "application/pdf",
    extractedText:
      "Country-level risk screening and remediation actions for partner organisations.",
  },
  {
    id: "ev-4",
    name: "anti-corruption-policy.pdf",
    mimeType: "application/pdf",
    extractedText: "Gift thresholds, whistleblower process, and board attestation.",
  },
  {
    id: "ev-5",
    name: "volunteer-mobilisation-stats.xlsx",
    mimeType: "application/vnd.ms-excel",
    extractedText: "14,200 volunteers; 9 countries; 62 local chapters active in 2025.",
  },
  {
    id: "ev-6",
    name: "board-sustainability-charter.pdf",
    mimeType: "application/pdf",
    extractedText:
      "Board charter integrating ISO 26000 pillars into oversight responsibilities.",
  },
];

export function isDemoOrg(orgId: string): boolean {
  return orgId === DEMO_ORG_ID;
}

export function getDemoQuestions(): FrameworkQuestion[] {
  return SAMPLE_QUESTIONS;
}

export function getDemoResponses(): QuestionResponse[] {
  return SAMPLE_QUESTIONS.map((q) => ({
    questionId: q.id,
    answer: DEMO_RESPONSES[q.id] ?? "Response on file.",
    evidenceFileIds: q.requiresEvidence
      ? [DEMO_EVIDENCE[0].id, DEMO_EVIDENCE[1].id]
      : undefined,
  }));
}

export function getDemoEvidence(): EvidenceFile[] {
  return DEMO_EVIDENCE;
}

export function getDemoOrganizationDetail(): OrganizationDetail & {
  questionnaire: {
    assessmentId: string;
    assessmentStatus: string;
    questionCount: number;
    answeredCount: number;
    evidenceCount: number;
    subjectName: string;
    questions: FrameworkQuestion[];
    responses: QuestionResponse[];
    evidenceFiles: EvidenceFile[];
  };
  selectedAssessmentId: string;
} {
  const questions = getDemoQuestions();
  const responses = getDemoResponses();
  const evidenceFiles = getDemoEvidence();

  const assessment: OrganizationAssessmentSummary = {
    id: DEMO_ASSESSMENT_ID,
    status: "submitted",
    submittedAt: "2025-11-15T10:00:00.000Z",
    startedAt: "2025-10-01T09:00:00.000Z",
    updatedAt: "2025-11-15T10:00:00.000Z",
    frameworkVersionId: "wci-iso26000-v2",
    frameworkName: "WCI ISO 26000",
    programId: "ldiw-wcd",
    programName: "LDIW / WCD Programme",
    responseCount: responses.length,
    evidenceCount: evidenceFiles.length,
  };

  const certification: OrganizationCertificationSummary = {
    id: "demo-cert-1",
    certId: "WCI-DEMO-2024",
    outcome: "not_certified",
    status: "provisional",
    handbookPercent: 68,
    platformPercent: null,
    issuedAt: null,
    expiresAt: null,
    sealType: null,
  };

  return {
    organization: {
      id: DEMO_ORG_ID,
      name: "GreenBridge Alliance",
      country: "Germany",
      industry: "Civil society",
      status: "active",
      contactEmail: "sustainability@greenbridge-alliance.demo",
      notes: "Demo seed organisation for evaluator walkthroughs.",
    },
    countryCode: 11,
    sectorCode: 22,
    assessments: [assessment],
    certifications: [certification],
    recommendedAssessmentId: DEMO_ASSESSMENT_ID,
    selectedAssessmentId: DEMO_ASSESSMENT_ID,
    questionnaire: {
      assessmentId: DEMO_ASSESSMENT_ID,
      assessmentStatus: "submitted",
      questionCount: questions.length,
      answeredCount: responses.length,
      evidenceCount: evidenceFiles.length,
      subjectName: "GreenBridge Alliance",
      questions,
      responses,
      evidenceFiles,
    },
  };
}

export function getDemoLoadedSourceLabel(): string {
  return `GreenBridge Alliance · LDIW / WCD Programme · submitted · ${SAMPLE_QUESTIONS.length}/${SAMPLE_QUESTIONS.length} answers · 6 evidence`;
}
