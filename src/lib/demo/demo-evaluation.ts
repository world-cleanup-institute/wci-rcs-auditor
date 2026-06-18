import { finalizeScoringOutput } from "@/lib/sustainability/scoring-wci";
import type { EvaluateAudit } from "@/lib/sustainability/evaluate-pipeline";
import type { SectorProfileId, SustainabilityInsights } from "@/lib/sustainability/types";

const DEMO_PILLARS = [
  {
    pillar: "Organisational Governance" as const,
    score: 4,
    rationale:
      "Board charter and quarterly ESG reporting demonstrate embedded governance practices.",
    evidence:
      "Board sustainability charter, annual impact report, strategic plan integration.",
    gap: "Third-party governance audit not yet completed.",
    confidence: "high" as const,
  },
  {
    pillar: "Human Rights" as const,
    score: 4,
    rationale:
      "Strong code of conduct, accessibility programme, and documented due diligence.",
    evidence: "HR policies, accessibility audits, country risk screening summaries.",
    gap: "Independent human-rights impact assessment pending for two new regions.",
    confidence: "high" as const,
  },
  {
    pillar: "Ethical Work" as const,
    score: 3,
    rationale:
      "Solid H&S and anti-corruption controls; ethics training coverage uneven for volunteers.",
    evidence: "ISO 45001-aligned policy, whistleblower hotline, ethics e-learning records.",
    gap: "Volunteer ethics completion rate below 80% in three chapters.",
    confidence: "medium" as const,
  },
  {
    pillar: "Environment" as const,
    score: 4,
    rationale:
      "Documented EMS, measurable targets, and Scope 1+2 inventory with reduction goals.",
    evidence: "Environmental management plan, emissions inventory, travel reduction data.",
    gap: "Scope 3 methodology still estimated for supplier and event categories.",
    confidence: "high" as const,
  },
  {
    pillar: "Fair Business" as const,
    score: 3,
    rationale:
      "Transparent procurement and grant controls; limited supplier audit depth.",
    evidence: "Tender policy, dual-approval grants, donor transparency reports.",
    gap: "Supplier sustainability audits not yet required below tier-1 vendors.",
    confidence: "medium" as const,
  },
  {
    pillar: "Consumer Concerns" as const,
    score: 3,
    rationale:
      "GDPR programme and communications guidelines in place; youth DPIA recently added.",
    evidence: "Privacy notices, style guide, DPIA documentation.",
    gap: "Stakeholder complaint resolution times not tracked centrally.",
    confidence: "medium" as const,
  },
  {
    pillar: "Social Commitment" as const,
    score: 4,
    rationale:
      "Large-scale volunteer mobilisation with outcome tracking and open education assets.",
    evidence: "Volunteer statistics, school curriculum reach, outcome framework.",
    gap: "Long-term behavioural impact study not yet published.",
    confidence: "high" as const,
  },
];

const DEMO_STRENGTHS = [
  "Board-level sustainability oversight with published annual impact reporting.",
  "Strong volunteer mobilisation reach with documented outcome metrics.",
  "Environmental programme includes Scope 1+2 inventory and science-aligned targets.",
  "Human-rights due diligence applied to new country programmes.",
];

const DEMO_GAPS = [
  "Volunteer ethics training completion uneven across local chapters.",
  "Scope 3 emissions still partly estimated for events and suppliers.",
  "Supplier sustainability audits not mandated beyond tier-1 vendors.",
  "Independent governance and human-rights assurance reviews not yet scheduled.",
];

const DEMO_RECOMMENDATIONS = [
  "Commission a third-party governance assurance review before certification submission.",
  "Mandate supplier sustainability questionnaires for all contracts above €10k.",
  "Publish a Scope 3 improvement plan with supplier engagement milestones for 2026.",
  "Roll out volunteer ethics training with chapter-level completion targets and tracking.",
  "Centralise stakeholder complaint SLAs and report resolution metrics quarterly.",
];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function runDemoEvaluation(input: {
  subjectName: string;
  profileId: SectorProfileId;
  organisationCode: number;
  countryCode: number;
  sectorCode: number;
  onStep?: (step: "extract" | "score" | "finalize") => void;
}): Promise<{ insights: SustainabilityInsights; audit: EvaluateAudit }> {
  input.onStep?.("extract");
  await sleep(700);
  input.onStep?.("score");
  await sleep(700);
  input.onStep?.("finalize");
  await sleep(400);

  const insights = finalizeScoringOutput({
    subjectName: input.subjectName,
    profileId: input.profileId,
    modelId: "demo-report-generator",
    guardedPillars: DEMO_PILLARS,
    strengths: DEMO_STRENGTHS,
    gaps: DEMO_GAPS,
    recommendations: DEMO_RECOMMENDATIONS,
    organisationCode: input.organisationCode,
    countryCode: input.countryCode,
    sectorCode: input.sectorCode,
  });

  const extractionPayload = {
    pillars: DEMO_PILLARS.map((p) => ({
      pillar: p.pillar,
      evidenceBullets: [p.evidence],
      gapBullets: [p.gap],
      confidence: p.confidence,
    })),
  };

  const scoringPayload = {
    subjectName: input.subjectName,
    pillars: DEMO_PILLARS,
    strengths: DEMO_STRENGTHS,
    gaps: DEMO_GAPS,
    recommendations: DEMO_RECOMMENDATIONS,
  };

  const audit: EvaluateAudit = {
    extractionPrompt: "[Demo mode] Pre-seeded extraction from GreenBridge Alliance questionnaire.",
    extractionRaw: JSON.stringify(extractionPayload),
    scoringPrompt: "[Demo mode] Pre-seeded scoring using LDIW / WCD weighting profile.",
    scoringRaw: JSON.stringify(scoringPayload),
  };

  return { insights, audit };
}
