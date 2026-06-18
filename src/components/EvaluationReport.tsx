"use client";

import dynamic from "next/dynamic";
import { memo, useMemo } from "react";
import { EvaluationChartsSkeleton } from "@/components/EvaluationChartsSkeleton";
import { CERTIFICATION_THRESHOLD } from "@/lib/sustainability/pillars";
import { describeSealId } from "@/lib/sustainability/seal-code";
import type { SustainabilityInsights } from "@/lib/sustainability/types";

const EvaluationCharts = dynamic(
  () =>
    import("@/components/EvaluationCharts").then((mod) => mod.EvaluationCharts),
  {
    loading: () => <EvaluationChartsSkeleton />,
    ssr: false,
  },
);

type Props = {
  insights: SustainabilityInsights;
};

function EvaluationReportInner({ insights }: Props) {
  const certified = insights.certificationStatus === "certified";
  const sealDescription = insights.sealId
    ? describeSealId(insights.sealId)
    : null;
  const pillarsOnTrack = useMemo(
    () =>
      insights.pillars.filter((p) => p.subScore >= CERTIFICATION_THRESHOLD)
        .length,
    [insights.pillars],
  );
  const avgMaturity = useMemo(
    () =>
      insights.pillars.reduce((s, p) => s + p.score, 0) / insights.pillars.length,
    [insights.pillars],
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div
          className={`mb-6 rounded-xl px-4 py-3 text-sm leading-relaxed ${
            certified
              ? "bg-emerald-50/80 text-emerald-950"
              : "bg-amber-50/80 text-amber-950"
          }`}
          role="status"
        >
          {certified ? (
            <>
              <p className="font-semibold">
                Meets the {CERTIFICATION_THRESHOLD}% certification threshold
              </p>
              <p className="mt-1">
                Provisional result — public seal after third-party verification.
                {insights.sealId && (
                  <span className="mt-2 block">
                    <span className="font-mono">{insights.sealId}</span>
                    {sealDescription && (
                      <span className="mt-0.5 block font-sans text-sm opacity-90">
                        {sealDescription}
                      </span>
                    )}
                  </span>
                )}
              </p>
            </>
          ) : (
            <>
              <p className="font-semibold">Confidential feedback</p>
              <p className="mt-1">
                Below the {CERTIFICATION_THRESHOLD}% threshold. Sub-threshold
                results are not for public display; no seal is issued.
              </p>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="text-sm font-medium text-text-muted">
              {insights.subjectName}
            </p>
            <p className="mt-1 text-4xl font-semibold tabular-nums leading-none tracking-[-0.02em] text-brand">
              {insights.wciResponsibilityScore}%
            </p>
            <p className="mt-2 text-base text-text-muted">
              WCI Responsibility Score · {CERTIFICATION_THRESHOLD}% required
            </p>
          </div>
          <dl className="grid gap-3 text-base sm:grid-cols-2">
            <div>
              <dt className="text-text-muted">Pillars on track</dt>
              <dd className="mt-0.5 font-semibold tabular-nums text-text">
                {pillarsOnTrack} / 7
              </dd>
            </div>
            <div>
              <dt className="text-text-muted">Avg maturity</dt>
              <dd className="mt-0.5 font-semibold tabular-nums text-text">
                {avgMaturity.toFixed(1)} / 5
              </dd>
            </div>
          </dl>
        </div>
        {insights.coverageWarning && (
          <p className="mt-4 rounded-lg bg-amber-50 px-4 py-2 text-base text-amber-900">
            {insights.coverageWarning}
          </p>
        )}
      </div>

      <EvaluationCharts insights={insights} />
    </div>
  );
}

export const EvaluationReport = memo(EvaluationReportInner);
