---
name: WCI Platform
description: Authoritative sustainability evaluation tooling with certification-grade clarity.
colors:
  brand: "#240642"
  brand-hover: "#381a56"
  accent: "#7a3ff1"
  success: "#37cd8f"
  canvas: "#f7f8fa"
  surface: "#ffffff"
  border: "#e8eaed"
  text: "#1a0a2e"
  text-muted: "#5f6368"
  danger: "#dc2626"
  danger-bg: "#fef2f2"
typography:
  display:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "normal"
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "normal"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  button-primary-hover:
    backgroundColor: "{colors.brand-hover}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    padding: "24px 32px"
  input:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "10px 14px"
---

# Design System: WCI Platform

## 1. Overview

**Creative North Star: "The Certification Desk"**

WCI Platform looks and feels like infrastructure for a standards body: evidence-first, rigorous, and calm. The UI prioritizes scores, pillar breakdowns, and certification status over decoration. Surfaces are organized with Stripe-like data density, but with approachable spacing so both assessors and organization representatives can scan complex assessment output without intimidation.

This system explicitly rejects greenwashed sustainability marketing: no leaf motifs, no vague eco-copy, no stock nature imagery, no inspirational filler where data belongs.

**Key Characteristics:**
- Deep purple brand anchor on neutral canvas/surface layering
- Large tabular scores as the primary focal point on result screens
- Flat-by-default elevation; depth via background tiers and borders, not heavy shadow
- Rounded, approachable controls (12–16px) without playful or consumer-app softness
- Status communicated with semantic color (success, danger, amber warnings) — never decorative green

## 2. Colors

A restrained certification palette: deep institutional purple, one accent for progress and emphasis, and cool neutrals for dense data.

### Primary
- **Institutional Plum** (#240642): Brand anchor — logo mark, primary CTAs, active nav, headline accents, hero score numerals. The dominant identity color; used for authority, not decoration.
- **Plum Depth** (#381a56): Hover and pressed states on primary actions and interactive brand surfaces.

### Secondary
- **Assessment Violet** (#7a3ff1): Progress bars, accent highlights, one pillar visualization color. Signals activity and AI pipeline progress — not a second brand.

### Tertiary
- **Certified Green** (#37cd8f): Positive certification status, environment pillar, success states. Used only when meaning is unambiguous (certified badge, success metric).

### Neutral
- **Canvas Mist** (#f7f8fa): Page background. The default field behind all content.
- **Surface White** (#ffffff): Cards, header, input areas, assistant message bubbles.
- **Rule Line** (#e8eaed): Borders, dividers, progress track backgrounds.
- **Ink Primary** (#1a0a2e): Body text, headings, high-emphasis labels.
- **Ink Muted** (#5f6368): Secondary labels, metadata, helper text, inactive nav.
- **Alert Red** (#dc2626): Errors and not-certified emphasis text.
- **Alert Wash** (#fef2f2): Error banner backgrounds.

### Named Rules
**The No-Greenwash Rule.** Green is reserved for verified positive states (certified, success metrics, environment pillar data). Never use green decoratively, as a page wash, or as generic "sustainability" signaling.

**The One Voice Rule.** Brand purple appears on ≤15% of any screen's surface area. Its rarity signals authority; overuse dilutes certification credibility.

## 3. Typography

**Display Font:** Inter (with system-ui, sans-serif)
**Body Font:** Inter (with system-ui, sans-serif)
**Label/Mono Font:** Inter for labels; monospace for seal IDs only

**Character:** Clean, neutral, and highly legible at small sizes. No serif display pairing — authority comes from hierarchy and data, not editorial contrast.

### Hierarchy
- **Display** (600, 3rem / 48px, 1.1): WCI Responsibility Score numerals and primary result metrics. Tabular nums always on.
- **Headline** (600, 1.5rem / 24px, 1.25): Section titles ("Pillar breakdown"), empty-state headings.
- **Title** (600, 1rem / 16px, 1.4): Card section headers, nav brand label, form group labels.
- **Body** (400, 0.875rem / 14px, 1.5): Default UI copy, chat messages, form values. Max ~65ch for explanatory paragraphs.
- **Label** (500, 0.75rem / 12px): Metadata, footnotes, model notes, threshold captions.

### Named Rules
**The Score-First Rule.** On evaluation result screens, the responsibility score is always the largest typographic element. Supporting copy is one weight step lighter and one size step smaller.

## 4. Elevation

This system is **flat by default**. Depth is conveyed through tonal layering — canvas → surface → border — not through shadow stacks. Cards use at most `shadow-sm` (0 1px 2px rgba(0,0,0,0.05)) as a subtle edge definition; shadows never carry structural meaning.

The sticky header uses `backdrop-blur-sm` and semi-opaque surface (`surface/95`) to separate chrome from content without lifting off the page.

### Named Rules
**The Flat-By-Default Rule.** Surfaces rest flat. Elevation appears only as a light edge on contained data panels (scorecards, pillar breakdown cards), never on buttons or nav items.

## 5. Components

Approachable authority: comfortable padding and rounded corners, but every component serves data clarity.

### Buttons
- **Shape:** Gently rounded (12px / rounded-xl), 44px min touch height on primary actions
- **Primary:** Institutional Plum background, white text, 10px 16px padding. Used for Send, Run Evaluation, Load Model.
- **Hover / Focus:** Plum Depth on hover; accent ring (`ring-2 ring-accent/20`) on focused inputs, border shift to accent on fields
- **Secondary / Ghost:** Surface background, border, muted text. Stop button during generation.

### Chips
- **Style:** Certification status badges — rounded-full, semantic background (success/15 for certified, red-50 for not certified)
- **State:** Certified vs not certified; no decorative filter chips

### Cards / Containers
- **Corner Style:** 16px (rounded-2xl)
- **Background:** Surface White on Canvas Mist
- **Shadow Strategy:** `shadow-sm` only on scorecard and pillar panels
- **Border:** 1px Rule Line
- **Internal Padding:** 24px mobile, 32px desktop (p-6 sm:p-8)

### Inputs / Fields
- **Style:** Canvas background, Rule Line border, 12px radius, 14px body text
- **Focus:** Accent border + accent/20 focus ring
- **Error / Disabled:** Danger banner for errors; 50% opacity when disabled

### Navigation
- **Style:** Sticky top bar, Surface White with blur, 56px height (h-14)
- **Brand:** 32px plum square mark with "W", wordmark hidden below sm breakpoint
- **Active state:** `bg-brand/8 text-brand` pill on current route
- **Inactive:** Muted text, canvas hover wash

### Scorecard (signature component)
- **Layout:** Subject name (label) → large score (display) → threshold caption → certification badge (right-aligned)
- **Pillar bars:** Horizontal progress with per-pillar color coding; brand and accent for governance/human rights, semantic colors for others
- **Disclaimer:** Always include AI-assisted provisional score footnote in label size

## 6. Do's and Don'ts

### Do:
- **Do** lead with the WCI Responsibility Score as the largest element on result screens.
- **Do** use tabular numerals for all scores, percentages, and progress values.
- **Do** keep assessor and org-facing copy plain and specific — scheme terminology where required, plain language for explanations.
- **Do** use semantic status colors (success, danger, amber) only when the status is explicit.
- **Do** maintain WCAG 2.1 AAA contrast targets on brand purples against white and canvas backgrounds.

### Don't:
- **Don't** use greenwashed marketing patterns: leaf icons, vague eco-copy, stock nature imagery, or "save the planet" tone.
- **Don't** hide scoring logic behind inspirational language — show pillars, thresholds, and evidence context.
- **Don't** treat sustainability as a decorative theme; this is certification infrastructure, not a campaign site.
- **Don't** add heavy shadows, glassmorphism, or gradient hero backgrounds.
- **Don't** use generic SaaS dashboard gray-on-gray without hierarchy — every data row needs clear label/value pairing.
