export type AuditorRole = "certification_auditor" | "assessor";

export type AuditorProfile = {
  id: string;
  name: string;
  email: string;
  role: AuditorRole;
  organisation: string;
};

export const AUDITOR_ROLE_LABELS: Record<AuditorRole, string> = {
  certification_auditor: "Certification auditor",
  assessor: "WCI assessor",
};

/** Demo session until Supabase auth is wired. */
export const DEMO_AUDITOR: AuditorProfile = {
  id: "auditor-demo",
  name: "M. Kõiv",
  email: "auditor@worldcleanup.org",
  role: "certification_auditor",
  organisation: "World Cleanup Institute",
};

export function getAuditorInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
