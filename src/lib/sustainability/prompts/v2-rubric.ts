export const CANONICAL_PILLAR_RUBRIC = `Scoring scale (per pillar, integer 1–5 only):
1 = Absent — No meaningful evidence; empty, off-topic, or purely generic statements with no initiatives.
2 = Emerging — Ad-hoc mentions or isolated pilots; no structure, targets, measurement, or ownership.
3 = Defined — Documented practices or programs with partial scope; limited KPIs, short-term, or fragmented.
4 = Managed — Structured approach with measurable progress, clear ownership; minor gaps in scope, verification, or longevity.
5 = Leading — Comprehensive strategy, long-term targets, KPIs, transparent reporting, and demonstrated impact (only if explicitly supported in responses).

Scoring discipline:
- Score ONLY from the questionnaire and evidence notes under each pillar heading.
- If a pillar has no answered questions, score MUST be 1 with gap "No responses provided for this pillar."
- Do not treat unverified claims (certifications, net-zero, "fully compliant") as proof without dates, scope, or third-party reference in the text.
- Marketing language without metrics caps at 2–3 unless specific KPIs, baselines, or years are cited.
- Contradictions within a pillar → lower score and note in gap.`;

export const CLAIM_AND_EVIDENCE_RULES = `Evidence and claims:
- For questions marked [Evidence requested], treat linked URLs/notes as supplementary context only; do not assume files were verified.
- Separate "stated in response" from "verified fact" in evidence text.
- List unverified or exaggerated claims under gap or unverifiedClaims when scoring.
- CSR reports: supporting context only; do not assume third-party verification unless explicitly stated.`;

export const PILLAR_FEW_SHOT_ANCHORS = `Calibration examples (illustrative — do not copy scores to other organisations):

Organisational Governance — Score 2: "We have a sustainability policy on our website." (generic, no monitoring)
Organisational Governance — Score 4: "Board ESG committee meets quarterly; annual public sustainability report with verified KPIs."

Environment — Score 1: (no answers under this pillar)
Environment — Score 4: "Landfill diversion 72% in 2024; pollution prevention plan with quarterly monitoring."

Human Rights — Score 3: "Worker safety training exists" (no coverage data for informal workers)
Human Rights — Score 5: Only if responses cite equal service access metrics, worker protections, and third-party audits.

Fair Business — Score 3: "We follow procurement rules" (no transparency on bidding)
Fair Business — Score 5: Only if responses cite open tender processes, anti-corruption controls, and compliance audits.`;

export const PILLAR_ORDER_LIST = `"Organisational Governance", "Human Rights", "Ethical Work", "Environment", "Fair Business", "Consumer Concerns", "Social Commitment"`;
