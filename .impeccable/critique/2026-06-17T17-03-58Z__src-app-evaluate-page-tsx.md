---
target: /evaluate
total_score: 22
p0_count: 1
p1_count: 2
timestamp: 2026-06-17T17-03-58Z
slug: src-app-evaluate-page-tsx
---
## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 2 | Model load and eval steps buried; disabled CTA gave no reason |
| 2 | Match System / Real World | 2 | Marketing hero clashed with certification-tool register |
| 3 | User Control and Freedom | 3 | Refresh and assessment switching present |
| 4 | Consistency and Standards | 3 | Matches design tokens; hero tone was off-brand |
| 5 | Error Prevention | 2 | Silent disabled CTA; no empty-org guidance |
| 6 | Recognition Rather Than Recall | 2 | Long assessment option strings; workflow not surfaced |
| 7 | Flexibility and Efficiency | 2 | Model controls only in nav |
| 8 | Aesthetic and Minimalist Design | 2 | Centered marketing layout on product surface |
| 9 | Error Recovery | 3 | Errors shown but low prominence |
| 10 | Help and Documentation | 1 | No inline help for scheme terms |
| **Total** | | **22/40** | **Needs work** |

## Anti-Patterns Verdict

**LLM:** Hero "Sustainability is everything" reads as greenwash marketing — direct anti-reference violation. Centered hero layout feels landing-page, not certification desk.

**Detector:** Clean (0 findings on evaluate components).

## Priority Issues (addressed in this pass)

- **[P0]** Marketing hero copy → replaced with task-oriented evaluator title
- **[P1]** No workflow visibility → added 4-step workflow nav
- **[P1]** Disabled CTA without explanation → blocking reason copy
- **[P2]** Empty org list → Supabase guidance message
- **[P2]** a11y gaps → labels, aria-live, progressbar roles

## Remaining

- **[P2]** Pillar contribution notation unclear for org reps (`/impeccable clarify`)
- **[P2]** Model controls still nav-only (`/impeccable layout`)
- **[P3]** Inline glossary for WCI terms (`/impeccable onboard`)
