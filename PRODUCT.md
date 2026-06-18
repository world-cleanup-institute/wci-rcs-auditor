# Product

## Register

product

## Users

Two audiences share equal priority:

- **WCI assessors and certification staff** run provisional, AI-assisted evaluations against the WCI Responsibility Score framework. They need fast access to organization data, clear pillar breakdowns, and confidence that results are traceable to evidence and scheme rules.
- **Organization representatives** review their sustainability posture, provisional scores, and certification status. They need to understand what the score means, where gaps are, and what to improve next — without wading through jargon or marketing fluff.

Both groups work in a professional, standards-driven context where credibility matters as much as speed.

## Product Purpose

WCI Platform is a browser-local sustainability evaluation tool. It connects to WCI organization and assessment data (via Supabase), runs AI-assisted scoring through the WCI Responsibility Score pipeline (WebLLM in-browser), and surfaces results in a scorecard with pillar-level detail and certification status.

Success looks like: users trust the output, get a useful provisional result quickly, and leave knowing what to do next.

## Brand Personality

**Authoritative. Rigorous. Clear.**

The interface should feel certification-grade and serious — like infrastructure for a standards body, not a sustainability startup landing page. Expert confidence without intimidation. Data and outcomes lead; decoration follows.

Reference quality bar: **Stripe** — clean data density, trustworthy polish, hierarchy that scales with complexity.

## Anti-references

- **Greenwashed marketing sites**: leaf icons, vague eco-copy, stock nature imagery, "save the planet" tone without substance.
- Generic sustainability branding that trades credibility for feel-good aesthetics.
- Interfaces that hide scoring logic behind inspirational language instead of showing pillar breakdowns and evidence.

## Design Principles

1. **Credibility over decoration** — Every screen should reinforce that this is a standards-based evaluation tool, not a campaign site.
2. **Show the work** — Scores, pillars, thresholds, and certification status are visible and explainable. Users should see *why*, not just a number.
3. **Clarity under complexity** — Assessment data is dense; the UI organizes it with Stripe-like hierarchy so both assessors and org reps can scan and act.
4. **Speed without shortcuts** — Provisional results should feel fast, but never at the cost of transparency about AI assistance and verification requirements.
5. **Accessible by default** — Design for WCAG 2.1 AAA where feasible; keyboard, contrast, and reduced motion are baseline expectations.

## Accessibility & Inclusion

- Target **WCAG 2.1 AAA** where feasible across evaluator workflows, scorecards, and navigation.
- Support keyboard navigation, sufficient color contrast on brand purples and status states, and `prefers-reduced-motion` for progress and loading animations.
- Plain language for org-facing copy; technical precision for assessor-facing labels where scheme terminology is required.
