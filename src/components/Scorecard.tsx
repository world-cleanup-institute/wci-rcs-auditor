"use client";

import { memo } from "react";
import {
  getPillarSdg,
  pillarSdgSurface,
} from "@/lib/sustainability/pillar-sdg-colors";
import type { PillarInsight } from "@/lib/sustainability/types";
import type { SustainabilityInsights } from "@/lib/sustainability/types";

type Props = {
  insights: SustainabilityInsights;
};

export const Scorecard = memo(function Scorecard({ insights }: Props) {
  return (
    <div className="space-y-8">
      {(insights.strengths.length > 0 ||
        insights.gaps.length > 0 ||
        insights.recommendations.length > 0) && (
        <section
          aria-labelledby="summary-insights-title"
          className="rounded-2xl border border-border bg-surface p-6 sm:p-8"
        >
          <h3
            id="summary-insights-title"
            className="mb-5 text-lg font-semibold text-brand"
          >
            Summary
          </h3>
          <div className="grid gap-6 sm:grid-cols-3">
            <InsightColumn title="Strengths" items={insights.strengths} />
            <InsightColumn title="Gaps" items={insights.gaps} />
            <InsightColumn
              title="Recommendations"
              items={insights.recommendations}
            />
          </div>
        </section>
      )}

      <section aria-labelledby="pillar-assessments-title">
        <h3
          id="pillar-assessments-title"
          className="mb-4 text-lg font-semibold text-brand"
        >
          Pillar assessments
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {insights.pillars.map((p) => (
            <PillarDetailCard key={p.pillar} pillar={p} />
          ))}
        </div>
      </section>
    </div>
  );
});

const CONFIDENCE_COPY: Record<
  PillarInsight["confidence"],
  { label: string; detail: string }
> = {
  high: {
    label: "High confidence in this rating",
    detail: "Questionnaire and evidence strongly support the maturity score.",
  },
  medium: {
    label: "Medium confidence in this rating",
    detail: "Some answers or evidence are thin; treat as provisional.",
  },
  low: {
    label: "Low confidence in this rating",
    detail: "Limited responses or evidence — verify before relying on this score.",
  },
};

function PillarDetailCard({ pillar }: { pillar: PillarInsight }) {
  const sdg = getPillarSdg(pillar.pillar);
  const confidence = CONFIDENCE_COPY[pillar.confidence];
  const detailsId = `pillar-${pillar.pillar.replace(/\s+/g, "-").toLowerCase()}-details`;

  return (
    <article
      className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface"
      aria-labelledby={detailsId}
    >
      <div
        className="px-5 pb-4 pt-5"
        style={{ backgroundColor: pillarSdgSurface(sdg.hex, 0.1) }}
      >
        <h4
          id={detailsId}
          className="text-base font-semibold leading-snug text-brand"
        >
          {pillar.pillar}
        </h4>
        <p className="mt-0.5 text-sm text-text-muted">
          SDG {sdg.sdg} · {sdg.sdgTitle}
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-text-muted">Maturity</dt>
            <dd className="mt-0.5 font-semibold tabular-nums text-text">
              {pillar.score}
              <span className="font-normal text-text-muted"> / 5</span>
            </dd>
          </div>
          <div>
            <dt className="text-text-muted">Score</dt>
            <dd className="mt-0.5 font-semibold tabular-nums text-text">
              {pillar.subScore}%
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-sm font-medium text-text">{confidence.label}</p>
        <p className="mt-0.5 text-sm leading-relaxed text-text-muted">
          {confidence.detail}
        </p>
      </div>

      <div className="space-y-4 border-t border-border px-5 py-4">
        <DetailSection
          title="Why this rating"
          value={pillar.rationale}
          empty="The model did not explain this rating."
        />
        <DetailSection
          title="Evidence cited"
          value={pillar.evidence}
          empty="No evidence was referenced for this pillar."
        />
        <DetailSection
          title="What to improve"
          value={pillar.gap}
          empty="No improvement area was identified."
        />
      </div>
    </article>
  );
}

function DetailSection({
  title,
  value,
  empty,
}: {
  title: string;
  value: string;
  empty: string;
}) {
  const text = value.trim() || empty;
  const isEmpty = !value.trim();

  return (
    <section>
      <h5 className="text-sm font-semibold text-text">{title}</h5>
      <p
        className={`mt-1 text-base leading-relaxed ${
          isEmpty ? "text-text-muted/70 italic" : "text-text-muted"
        }`}
      >
        {text}
      </p>
    </section>
  );
}

function InsightColumn({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h4 className="mb-2 text-sm font-semibold text-text">{title}</h4>
      {items.length === 0 ? (
        <p className="text-sm text-text-muted">None identified</p>
      ) : (
        <ul className="list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-text-muted">
          {items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
