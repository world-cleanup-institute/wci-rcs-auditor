/**
 * WCI Seal Code System v2.0
 * Format: WCI x.y.z.ss — organisation · country · sector · score (00–99)
 * Certified at ≥ 65. Registers A–C are append-only; score updates on re-certification.
 */

import { CERTIFICATION_THRESHOLD } from "./pillars";

// ——— Register A · segment x ———

export const ORGANISATION_REGISTER: Record<number, string> = {
  1: "LDI — Let's Do It World",
  2: "BBE — Bundesnetzwerk Bürgerschaftliches Engagement",
};

// ——— Register B · segment y ———

export type CountryEntry = {
  label: string;
  iso: string;
  group: "eu" | "eea" | "candidate" | "other";
};

export const COUNTRY_REGISTER: Record<number, CountryEntry> = {
  1: { label: "Austria", iso: "AT", group: "eu" },
  2: { label: "Belgium", iso: "BE", group: "eu" },
  3: { label: "Bulgaria", iso: "BG", group: "eu" },
  4: { label: "Croatia", iso: "HR", group: "eu" },
  5: { label: "Cyprus", iso: "CY", group: "eu" },
  6: { label: "Czechia", iso: "CZ", group: "eu" },
  7: { label: "Denmark", iso: "DK", group: "eu" },
  8: { label: "Estonia", iso: "EE", group: "eu" },
  9: { label: "Finland", iso: "FI", group: "eu" },
  10: { label: "France", iso: "FR", group: "eu" },
  11: { label: "Germany", iso: "DE", group: "eu" },
  12: { label: "Greece", iso: "GR", group: "eu" },
  13: { label: "Hungary", iso: "HU", group: "eu" },
  14: { label: "Ireland", iso: "IE", group: "eu" },
  15: { label: "Italy", iso: "IT", group: "eu" },
  16: { label: "Latvia", iso: "LV", group: "eu" },
  17: { label: "Lithuania", iso: "LT", group: "eu" },
  18: { label: "Luxembourg", iso: "LU", group: "eu" },
  19: { label: "Malta", iso: "MT", group: "eu" },
  20: { label: "Netherlands", iso: "NL", group: "eu" },
  21: { label: "Poland", iso: "PL", group: "eu" },
  22: { label: "Portugal", iso: "PT", group: "eu" },
  23: { label: "Romania", iso: "RO", group: "eu" },
  24: { label: "Slovakia", iso: "SK", group: "eu" },
  25: { label: "Slovenia", iso: "SI", group: "eu" },
  26: { label: "Spain", iso: "ES", group: "eu" },
  27: { label: "Sweden", iso: "SE", group: "eu" },
  28: { label: "Iceland", iso: "IS", group: "eea" },
  29: { label: "Liechtenstein", iso: "LI", group: "eea" },
  30: { label: "Norway", iso: "NO", group: "eea" },
  31: { label: "Switzerland", iso: "CH", group: "eea" },
  32: { label: "Albania", iso: "AL", group: "candidate" },
  33: { label: "Bosnia and Herzegovina", iso: "BA", group: "candidate" },
  34: { label: "Georgia", iso: "GE", group: "candidate" },
  35: { label: "Moldova", iso: "MD", group: "candidate" },
  36: { label: "Montenegro", iso: "ME", group: "candidate" },
  37: { label: "North Macedonia", iso: "MK", group: "candidate" },
  38: { label: "Serbia", iso: "RS", group: "candidate" },
  39: { label: "Türkiye", iso: "TR", group: "candidate" },
  40: { label: "Ukraine", iso: "UA", group: "candidate" },
  41: { label: "United Kingdom", iso: "GB", group: "other" },
  42: { label: "Andorra", iso: "AD", group: "other" },
  43: { label: "Monaco", iso: "MC", group: "other" },
  44: { label: "San Marino", iso: "SM", group: "other" },
  45: { label: "Vatican City", iso: "VA", group: "other" },
  46: { label: "Kosovo", iso: "XK", group: "other" },
};

// ——— Register C · segment z ———

/** ISO 26000 core subjects (conceptual; reserved 1–7, not used as industry seal segment). */
export const ISO_CORE_SUBJECT_REGISTER: Record<number, string> = {
  1: "Organisational Governance",
  2: "Human Rights",
  3: "Labour / Ethical Work",
  4: "Environment",
  5: "Fair Operating Practices",
  6: "Consumer / Stakeholder Issues",
  7: "Community Involvement & Development",
};

/** Applied industry / activity sectors (10–29) — used in issued seal codes. */
export const APPLIED_SECTOR_REGISTER: Record<number, string> = {
  10: "Energy & Utilities",
  11: "Manufacturing & Industry",
  12: "Food, Agriculture & Beverages",
  13: "Built Environment & Construction",
  14: "Mobility, Transport & Logistics",
  15: "Retail, Consumer Goods & Packaging",
  16: "Finance, Insurance & Investment",
  17: "ICT, Digital & Data",
  18: "Tourism, Hospitality & Events",
  19: "Health & Social Care",
  20: "Education & Research",
  21: "Public Sector & Administration",
  22: "Civil Society & Non-Profit",
  23: "Waste, Water & Circular Economy",
  24: "Textiles, Apparel & Fashion",
  25: "Sport, Culture & Media",
  26: "Extractives & Raw Materials",
  27: "Chemicals & Materials",
  28: "Professional & Business Services",
  29: "Cross-sector / Holding / Other",
};

/** Full sector register (core subjects + applied sectors). */
export const SECTOR_REGISTER: Record<number, string> = {
  ...ISO_CORE_SUBJECT_REGISTER,
  ...APPLIED_SECTOR_REGISTER,
};

const COUNTRY_ALIASES: Record<string, number> = {
  austria: 1,
  at: 1,
  belgium: 2,
  be: 2,
  bulgaria: 3,
  bg: 3,
  croatia: 4,
  hr: 4,
  cyprus: 5,
  cy: 5,
  czechia: 6,
  czech: 6,
  "czech republic": 6,
  cz: 6,
  denmark: 7,
  dk: 7,
  estonia: 8,
  ee: 8,
  finland: 9,
  fi: 9,
  france: 10,
  fr: 10,
  germany: 11,
  de: 11,
  greece: 12,
  gr: 12,
  hungary: 13,
  hu: 13,
  ireland: 14,
  ie: 14,
  italy: 15,
  it: 15,
  latvia: 16,
  lv: 16,
  lithuania: 17,
  lt: 17,
  luxembourg: 18,
  lu: 18,
  malta: 19,
  mt: 19,
  netherlands: 20,
  nl: 20,
  poland: 21,
  pl: 21,
  portugal: 22,
  pt: 22,
  romania: 23,
  ro: 23,
  slovakia: 24,
  sk: 24,
  slovenia: 25,
  si: 25,
  spain: 26,
  es: 26,
  sweden: 27,
  se: 27,
  iceland: 28,
  is: 28,
  liechtenstein: 29,
  li: 29,
  norway: 30,
  no: 30,
  switzerland: 31,
  ch: 31,
  albania: 32,
  al: 32,
  "bosnia and herzegovina": 33,
  bosnia: 33,
  ba: 33,
  georgia: 34,
  ge: 34,
  moldova: 35,
  md: 35,
  montenegro: 36,
  me: 36,
  "north macedonia": 37,
  macedonia: 37,
  mk: 37,
  serbia: 38,
  rs: 38,
  türkiye: 39,
  turkiye: 39,
  turkey: 39,
  tr: 39,
  ukraine: 40,
  ua: 40,
  "united kingdom": 41,
  uk: 41,
  gb: 41,
  england: 41,
  scotland: 41,
  wales: 41,
  andorra: 42,
  ad: 42,
  monaco: 43,
  mc: 43,
  "san marino": 44,
  sm: 44,
  "vatican city": 45,
  vatican: 45,
  va: 45,
  kosovo: 46,
  xk: 46,
};

const INDUSTRY_SECTOR_ALIASES: Record<string, number> = {
  energy: 10,
  utilities: 10,
  power: 10,
  manufacturing: 11,
  industry: 11,
  industrial: 11,
  agriculture: 12,
  food: 12,
  beverage: 12,
  farming: 12,
  construction: 13,
  "built environment": 13,
  infrastructure: 13,
  "real estate": 13,
  transport: 14,
  mobility: 14,
  logistics: 14,
  freight: 14,
  retail: 15,
  "consumer goods": 15,
  fmcg: 15,
  packaging: 15,
  finance: 16,
  banking: 16,
  insurance: 16,
  investment: 16,
  ict: 17,
  tech: 17,
  technology: 17,
  software: 17,
  digital: 17,
  "data centre": 17,
  "data center": 17,
  tourism: 18,
  hospitality: 18,
  events: 18,
  hotel: 18,
  health: 19,
  healthcare: 19,
  pharma: 19,
  pharmaceutical: 19,
  "social care": 19,
  education: 20,
  research: 20,
  university: 20,
  school: 20,
  government: 21,
  "public sector": 21,
  administration: 21,
  municipality: 21,
  "civil society": 22,
  nonprofit: 22,
  "non-profit": 22,
  ngo: 22,
  foundation: 22,
  association: 22,
  waste: 23,
  water: 23,
  circular: 23,
  cleanup: 23,
  recycling: 23,
  textiles: 24,
  fashion: 24,
  apparel: 24,
  clothing: 24,
  sport: 25,
  culture: 25,
  media: 25,
  mining: 26,
  forestry: 26,
  extractives: 26,
  chemicals: 27,
  plastics: 27,
  materials: 27,
  consulting: 28,
  services: 28,
  "professional services": 28,
  "business services": 28,
  legal: 28,
  "cross-sector": 29,
  conglomerate: 29,
  holding: 29,
};

export type SealCodeInput = {
  organisationCode: number;
  countryCode: number;
  sectorCode: number;
  wciResponsibilityScore: number;
};

export function getOrganisationLabel(code: number): string {
  return ORGANISATION_REGISTER[code] ?? `Organisation ${code}`;
}

export function getCountryLabel(code: number): string {
  const entry = COUNTRY_REGISTER[code];
  if (!entry) return `Country ${code}`;
  return `${entry.label} (${entry.iso})`;
}

export function getSectorLabel(code: number): string {
  return SECTOR_REGISTER[code] ?? `Sector ${code}`;
}

export function isAppliedSectorCode(code: number): boolean {
  return code >= 10 && code <= 29;
}

/** Map country name or ISO code to Register B code. Defaults to Germany (11). */
export function resolveCountryCode(country: string | null | undefined): number {
  if (!country) return 11;
  const key = country.trim().toLowerCase();
  if (COUNTRY_ALIASES[key] !== undefined) return COUNTRY_ALIASES[key];
  for (const [alias, code] of Object.entries(COUNTRY_ALIASES)) {
    if (key.includes(alias) || alias.includes(key)) return code;
  }
  return 11;
}

/** Map industry label to Register C applied sector (10–29). Defaults to 29. */
export function resolveSectorCode(industry: string | null | undefined): number {
  if (!industry) return 29;
  const key = industry.trim().toLowerCase();
  if (INDUSTRY_SECTOR_ALIASES[key] !== undefined) {
    return INDUSTRY_SECTOR_ALIASES[key];
  }
  for (const [label, code] of Object.entries(INDUSTRY_SECTOR_ALIASES)) {
    if (key.includes(label) || label.includes(key)) return code;
  }
  return 29;
}

export function formatSealId(input: SealCodeInput): string {
  const ss = Math.min(
    99,
    Math.max(0, Math.round(input.wciResponsibilityScore)),
  );
  return `WCI ${input.organisationCode}.${input.countryCode}.${input.sectorCode}.${String(ss).padStart(2, "0")}`;
}

const SEAL_ID_PATTERN =
  /^WCI\s+(\d+)\.(\d+)\.(\d+)\.(\d{2})$/i;

export function parseSealId(sealId: string): SealCodeInput | null {
  const match = sealId.trim().match(SEAL_ID_PATTERN);
  if (!match) return null;
  return {
    organisationCode: Number(match[1]),
    countryCode: Number(match[2]),
    sectorCode: Number(match[3]),
    wciResponsibilityScore: Number(match[4]),
  };
}

export function describeSealCode(input: SealCodeInput): string {
  const org = getOrganisationLabel(input.organisationCode).split(" — ")[0];
  const country = COUNTRY_REGISTER[input.countryCode]?.label ?? `Country ${input.countryCode}`;
  const sector = getSectorLabel(input.sectorCode);
  const score = Math.round(input.wciResponsibilityScore);
  const certified = isCertified(score);
  return `${org} · ${country} · ${sector} · Score ${score}${certified ? " (Certified)" : " (Not certified)"}`;
}

export function describeSealId(sealId: string): string | null {
  const parsed = parseSealId(sealId);
  if (!parsed) return null;
  return describeSealCode(parsed);
}

export function isCertified(wciResponsibilityScore: number): boolean {
  return wciResponsibilityScore >= CERTIFICATION_THRESHOLD;
}
