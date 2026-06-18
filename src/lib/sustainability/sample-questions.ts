import type { FrameworkQuestion } from "./types";

/** Representative WCI 7-pillar questionnaire — 3–4 questions per pillar. */
export const SAMPLE_QUESTIONS: FrameworkQuestion[] = [
  // Organisational Governance
  {
    id: "og-1",
    pillar: "Organisational Governance",
    text: "Describe your governance structure for sustainability and social responsibility.",
    requiresEvidence: false,
  },
  {
    id: "og-2",
    pillar: "Organisational Governance",
    text: "How do you monitor and report on sustainability performance?",
    requiresEvidence: true,
  },
  {
    id: "og-3",
    pillar: "Organisational Governance",
    text: "Is sustainability integrated into strategic planning and board oversight?",
  },
  // Human Rights
  {
    id: "hr-1",
    pillar: "Human Rights",
    text: "What policies protect workers, volunteers, and vulnerable groups?",
  },
  {
    id: "hr-2",
    pillar: "Human Rights",
    text: "How do you ensure non-discrimination and equal access to your services?",
    requiresEvidence: true,
  },
  {
    id: "hr-3",
    pillar: "Human Rights",
    text: "Do you conduct human-rights due diligence? Describe scope and frequency.",
  },
  // Ethical Work
  {
    id: "ew-1",
    pillar: "Ethical Work",
    text: "Describe fair employment / volunteer conditions, health and safety practices.",
  },
  {
    id: "ew-2",
    pillar: "Ethical Work",
    text: "What anti-corruption and ethical conduct policies are in place?",
    requiresEvidence: true,
  },
  {
    id: "ew-3",
    pillar: "Ethical Work",
    text: "How are staff and volunteers trained on ethical work practices?",
  },
  // Environment
  {
    id: "env-1",
    pillar: "Environment",
    text: "Describe your environmental management program and pollution prevention measures.",
    requiresEvidence: true,
  },
  {
    id: "env-2",
    pillar: "Environment",
    text: "What measurable environmental targets and KPIs do you track?",
    requiresEvidence: true,
  },
  {
    id: "env-3",
    pillar: "Environment",
    text: "How do you manage waste, energy, and resource use?",
  },
  {
    id: "env-4",
    pillar: "Environment",
    text: "Do you report Scope 1/2/3 emissions? Provide baseline year and reduction targets.",
    requiresEvidence: true,
  },
  // Fair Business
  {
    id: "fb-1",
    pillar: "Fair Business",
    text: "Describe procurement and partner selection transparency.",
  },
  {
    id: "fb-2",
    pillar: "Fair Business",
    text: "What controls prevent corruption and ensure fair competition?",
    requiresEvidence: true,
  },
  {
    id: "fb-3",
    pillar: "Fair Business",
    text: "How is public or sponsor funding handled and reported?",
  },
  // Consumer Concerns
  {
    id: "cc-1",
    pillar: "Consumer Concerns",
    text: "How do you protect stakeholder / participant data and privacy?",
  },
  {
    id: "cc-2",
    pillar: "Consumer Concerns",
    text: "How do you ensure fair, accessible, and non-misleading public communication?",
  },
  // Social Commitment
  {
    id: "sc-1",
    pillar: "Social Commitment",
    text: "Describe community engagement and civic mobilisation activities.",
    requiresEvidence: true,
  },
  {
    id: "sc-2",
    pillar: "Social Commitment",
    text: "What education or awareness programmes do you run?",
  },
  {
    id: "sc-3",
    pillar: "Social Commitment",
    text: "How do you measure social impact of your programmes?",
    requiresEvidence: true,
  },
  {
    id: "sc-4",
    pillar: "Social Commitment",
    text: "Describe volunteer mobilisation reach (countries, participants, frequency).",
  },
];
