"use client";

import { memo, useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getPillarSdg } from "@/lib/sustainability/pillar-sdg-colors";
import { CERTIFICATION_THRESHOLD } from "@/lib/sustainability/pillars";
import type { PillarName } from "@/lib/sustainability/pillars";
import type { SustainabilityInsights } from "@/lib/sustainability/types";

const PILLAR_SHORT: Record<string, string> = {
  "Organisational Governance": "Governance",
  "Human Rights": "Human Rights",
  "Ethical Work": "Ethical Work",
  Environment: "Environment",
  "Fair Business": "Fair Business",
  "Consumer Concerns": "Consumer",
  "Social Commitment": "Social",
};

const CHART = {
  muted: "#e8eaed",
};

type Props = {
  insights: SustainabilityInsights;
};

function EvaluationChartsInner({ insights }: Props) {
  const radarData = useMemo(
    () =>
      insights.pillars.map((p) => ({
        pillar: PILLAR_SHORT[p.pillar] ?? p.pillar,
        score: p.subScore,
        threshold: CERTIFICATION_THRESHOLD,
      })),
    [insights.pillars],
  );

  const contributionData = useMemo(
    () =>
      insights.pillars.map((p) => ({
        pillar: PILLAR_SHORT[p.pillar] ?? p.pillar,
        pillarName: p.pillar as PillarName,
        contribution: p.contribution,
        fill: getPillarSdg(p.pillar).hex,
      })),
    [insights.pillars],
  );

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <ChartPanel title="Pillar radar">
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="72%">
              <PolarGrid stroke={CHART.muted} />
              <PolarAngleAxis
                dataKey="pillar"
                tick={{ fill: "#5f6368", fontSize: 11 }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                tick={{ fill: "#5f6368", fontSize: 10 }}
              />
              <Radar
                name="Threshold"
                dataKey="threshold"
                stroke="#d1d5db"
                fill="#d1d5db"
                fillOpacity={0.12}
                strokeDasharray="4 4"
              />
              <Radar
                name="Pillar score"
                dataKey="score"
                stroke="#00689D"
                fill="#7a3ff1"
                fillOpacity={0.22}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: `1px solid ${CHART.muted}`,
                  fontSize: 13,
                }}
              />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </ChartPanel>

      <ChartPanel title="Score contribution">
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={contributionData} margin={{ left: 0, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART.muted} />
              <XAxis
                dataKey="pillar"
                tick={{ fill: "#5f6368", fontSize: 10 }}
                interval={0}
                angle={-25}
                textAnchor="end"
                height={52}
              />
              <YAxis tick={{ fill: "#5f6368", fontSize: 11 }} unit=" pts" />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: `1px solid ${CHART.muted}`,
                  fontSize: 13,
                }}
                formatter={(value) => [
                  typeof value === "number" ? value.toFixed(1) : value,
                  "Points to total",
                ]}
              />
              <Bar
                dataKey="contribution"
                name="Points to total"
                radius={[6, 6, 0, 0]}
              >
                {contributionData.map((entry) => (
                  <Cell key={entry.pillarName} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartPanel>
    </div>
  );
}

export const EvaluationCharts = memo(EvaluationChartsInner);

function ChartPanel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 [contain:layout]">
      <h3 className="text-lg font-semibold text-brand">{title}</h3>
      <div className="mt-4">{children}</div>
    </div>
  );
}
