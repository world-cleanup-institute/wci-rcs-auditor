"use client";

import {
  getWeightingProfile,
  RELEVANCE_LABELS,
  type WeightingProfile,
} from "@/lib/sustainability/weighting-profiles";
import { CERTIFICATION_THRESHOLD } from "@/lib/sustainability/pillars";

type Props = {
  profileId: WeightingProfile["id"];
  organisationLabel?: string;
  /** Strip outer chrome when nested inside a parent disclosure. */
  embedded?: boolean;
};

export function WeightingProfilePanel({
  profileId,
  organisationLabel,
  embedded = false,
}: Props) {
  const profile = getWeightingProfile(profileId);

  if (profile.id === "DEFAULT_EQUAL") {
    return null;
  }

  const content = (
    <>
      {!embedded && (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3
              id="weighting-profile-title"
              className="text-base font-semibold text-brand"
            >
              Sector weighting profile
            </h3>
            <p className="mt-1 text-sm text-text-muted">
              {profile.label} · {profile.version} ·{" "}
              <span className="capitalize">{profile.status}</span>
            </p>
          </div>
          <a
            href={profile.schemeRulesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-brand underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Scheme rules
          </a>
        </div>
      )}

      {embedded && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-text-muted">
            {profile.sectorType}. {profile.description}
          </p>
          <a
            href={profile.schemeRulesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 text-sm font-medium text-brand underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Scheme rules
          </a>
        </div>
      )}

      {!embedded && (
        <>
          <p className="mt-3 text-sm leading-relaxed text-text-muted">
            {profile.sectorType}. {profile.description}
          </p>
          {organisationLabel && (
            <p className="mt-2 text-sm text-text-muted">
              Organisation register: {organisationLabel}
            </p>
          )}
          <p className="mt-2 text-xs leading-relaxed text-text-muted">
            {profile.statusNote} Applied consistently to every organisation of
            this type. No pillar is weighted to zero.
          </p>
        </>
      )}

      {embedded && organisationLabel && (
        <p className="mt-2 text-sm text-text-muted">
          Organisation register: {organisationLabel}
        </p>
      )}

      <div className={embedded ? "mt-3 overflow-x-auto" : "mt-4 overflow-x-auto"}>
        <table className="w-full min-w-[32rem] text-left text-sm">
          <thead>
            <tr className="border-b border-border text-text-muted">
              <th className="pb-2 pr-3 font-medium">Pillar</th>
              <th className="pb-2 pr-3 font-medium">Weight</th>
              <th className="pb-2 pr-3 font-medium">Relevance</th>
              <th className="pb-2 font-medium">Rationale</th>
            </tr>
          </thead>
          <tbody>
            {profile.pillarMeta.map((row) => (
              <tr key={row.pillar} className="border-b border-border/60">
                <td className="py-2.5 pr-3 align-top font-medium text-text">
                  {row.pillar}
                  <span className="mt-0.5 block text-xs font-normal text-text-muted">
                    {row.isoSubject}
                  </span>
                </td>
                <td className="py-2.5 pr-3 align-top tabular-nums text-text">
                  {profile.weights[row.pillar]}%
                </td>
                <td className="py-2.5 pr-3 align-top text-text-muted">
                  {RELEVANCE_LABELS[row.relevance]}
                </td>
                <td className="py-2.5 align-top text-text-muted">
                  {row.rationale}
                  {row.consumerReframe && (
                    <span className="mt-1 block text-xs">
                      {row.consumerReframe}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-text-muted">
        Score = Σ (pillar sub-score × pillar weight). The {profile.label}{" "}
        profile changes how pillars combine, not the {CERTIFICATION_THRESHOLD}%
        certification threshold.
      </p>
    </>
  );

  if (embedded) {
    return content;
  }

  return (
    <section
      aria-labelledby="weighting-profile-title"
      className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
    >
      {content}
    </section>
  );
}
