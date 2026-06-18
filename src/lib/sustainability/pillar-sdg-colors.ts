import type { PillarName } from "./pillars";

/** Official SDG icon colours — UN DGC guidelines, September 2023. */
export type PillarSdgTheme = {
  sdg: number;
  sdgTitle: string;
  hex: string;
  colorName: string;
};

export const PILLAR_SDG_COLORS: Record<PillarName, PillarSdgTheme> = {
  "Organisational Governance": {
    sdg: 16,
    sdgTitle: "Peace, justice & strong institutions",
    hex: "#00689D",
    colorName: "Royal Blue",
  },
  "Human Rights": {
    sdg: 10,
    sdgTitle: "Reduced inequalities",
    hex: "#DD1367",
    colorName: "Magenta",
  },
  "Ethical Work": {
    sdg: 8,
    sdgTitle: "Decent work & economic growth",
    hex: "#A21942",
    colorName: "Burgundy Red",
  },
  Environment: {
    sdg: 13,
    sdgTitle: "Climate action",
    hex: "#3F7E44",
    colorName: "Dark Green",
  },
  "Fair Business": {
    sdg: 12,
    sdgTitle: "Responsible consumption & production",
    hex: "#BF8B2E",
    colorName: "Dark Mustard",
  },
  "Consumer Concerns": {
    sdg: 3,
    sdgTitle: "Good health & well-being",
    hex: "#4C9F38",
    colorName: "Kelly Green",
  },
  "Social Commitment": {
    sdg: 17,
    sdgTitle: "Partnerships for the goals",
    hex: "#19486A",
    colorName: "Navy Blue",
  },
};

/** Light surface tint for cards — SDG colours on white/light grey only per UN guidelines. */
export function pillarSdgSurface(hex: string, alpha = 0.1): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getPillarSdg(pillar: PillarName): PillarSdgTheme {
  return PILLAR_SDG_COLORS[pillar];
}
