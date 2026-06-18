"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppNav } from "@/components/AppNav";
import { EvaluationReport } from "@/components/EvaluationReport";
import { ModelControls } from "@/components/ModelControls";
import { Scorecard } from "@/components/Scorecard";
import { StatusCheck } from "@/components/StatusCheck";
import { WeightingProfilePanel } from "@/components/WeightingProfilePanel";
import { useWebLLM } from "@/hooks/useWebLLM";
import {
  EVAL_PIPELINE_STEPS,
  runEvaluatePipeline,
  type EvaluateAudit,
} from "@/lib/sustainability/evaluate-pipeline";
import type { SupabaseOrganizationSummary } from "@/lib/supabase/org-metadata";
import type {
  OrganizationCertificationSummary,
  OrganizationDetail,
} from "@/lib/supabase/fetch-organization";
import {
  DEMO_ORG_ID,
  DEMO_ORG_SUMMARY,
  getDemoOrganizationDetail,
  isDemoOrg,
} from "@/lib/demo/demo-organization";
import { runDemoEvaluation } from "@/lib/demo/demo-evaluation";
import {
  getProfileSummaryLabel,
  resolveScoringContext,
} from "@/lib/sustainability/resolve-weighting-profile";
import type {
  EvidenceFile,
  FrameworkQuestion,
  QuestionResponse,
  SustainabilityInsights,
} from "@/lib/sustainability/types";

const EVAL_MODEL_DEFAULT = "Qwen2.5-1.5B-Instruct-q4f16_1-MLC";

type EvalStep = "idle" | "extract" | "score" | "finalize" | "done";

export default function EvaluatePage() {
  const { status, activeModelId, progress, error, load, completeJson } =
    useWebLLM();

  const [subjectName, setSubjectName] = useState("");
  const [countryCode, setCountryCode] = useState(11);
  const [sectorCode, setSectorCode] = useState(23);
  const [selectedModel, setSelectedModel] = useState(EVAL_MODEL_DEFAULT);
  const [parsedQuestions, setParsedQuestions] = useState<FrameworkQuestion[]>(
    [],
  );
  const [parsedResponses, setParsedResponses] = useState<QuestionResponse[]>(
    [],
  );
  const [evidenceFiles, setEvidenceFiles] = useState<EvidenceFile[]>([]);
  const [organizations, setOrganizations] = useState<
    SupabaseOrganizationSummary[]
  >([]);
  const [selectedOrgId, setSelectedOrgId] = useState("");
  const [orgDetail, setOrgDetail] = useState<OrganizationDetail | null>(null);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState("");
  const [supabaseLoading, setSupabaseLoading] = useState(false);
  const [evalStep, setEvalStep] = useState<EvalStep>("idle");
  const [evalError, setEvalError] = useState<string | null>(null);
  const [insights, setInsights] = useState<SustainabilityInsights | null>(null);
  const [audit, setAudit] = useState<EvaluateAudit | null>(null);
  const resultsRef = useRef<HTMLElement>(null);
  const demoBootstrapped = useRef(false);

  const isDemo = isDemoOrg(selectedOrgId);

  const activeAssessment = orgDetail?.assessments.find(
    (a) => a.id === selectedAssessmentId,
  );

  const scoringContext = useMemo(
    () =>
      resolveScoringContext({
        programName:
          activeAssessment?.programName ??
          (isDemo ? "LDIW / WCD Programme" : null),
        frameworkName: activeAssessment?.frameworkName,
        industry: orgDetail?.organization.industry,
        organisationName: orgDetail?.organization.name ?? subjectName,
      }),
    [activeAssessment, orgDetail, isDemo, subjectName],
  );

  const isLoading = status === "loading";
  const isGenerating = status === "generating";
  const isReady = status === "ready" || status === "generating";

  const applyDemoOrganization = useCallback(() => {
    const demo = getDemoOrganizationDetail();
    setSupabaseLoading(true);
    setEvalError(null);
    setInsights(null);
    setAudit(null);
    setOrgDetail(demo);
    setSubjectName(demo.organization.name);
    setCountryCode(demo.countryCode);
    setSectorCode(demo.sectorCode);
    setSelectedAssessmentId(demo.selectedAssessmentId);
    setParsedQuestions(demo.questionnaire.questions);
    setParsedResponses(demo.questionnaire.responses);
    setEvidenceFiles(demo.questionnaire.evidenceFiles);
    setSupabaseLoading(false);
  }, []);

  const fetchOrganizations = useCallback(async () => {
    setSupabaseLoading(true);
    setEvalError(null);
    try {
      const res = await fetch("/api/organizations");
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Failed to fetch organizations");
      const remote = (body.organizations ?? []).filter(
        (o: SupabaseOrganizationSummary) => o.id !== DEMO_ORG_ID,
      );
      setOrganizations([DEMO_ORG_SUMMARY, ...remote]);
    } catch (err) {
      setOrganizations([DEMO_ORG_SUMMARY]);
      setEvalError(
        err instanceof Error ? err.message : "Failed to fetch organizations",
      );
    } finally {
      if (!demoBootstrapped.current) {
        demoBootstrapped.current = true;
        setSelectedOrgId(DEMO_ORG_ID);
        applyDemoOrganization();
      }
      setSupabaseLoading(false);
    }
  }, [applyDemoOrganization]);

  const loadOrganization = useCallback(
    async (orgId: string, assessmentId?: string) => {
      if (!orgId) return;
      if (isDemoOrg(orgId)) {
        applyDemoOrganization();
        return;
      }
      setSupabaseLoading(true);
      setEvalError(null);
      setInsights(null);
      setAudit(null);
      setParsedQuestions([]);
      setParsedResponses([]);
      setEvidenceFiles([]);
      if (!assessmentId) setOrgDetail(null);

      try {
        const qs = assessmentId
          ? `?assessmentId=${encodeURIComponent(assessmentId)}`
          : "";
        const res = await fetch(`/api/organizations/${orgId}${qs}`);
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Failed to load organization");

        const detail: OrganizationDetail = {
          organization: body.organization,
          countryCode: body.countryCode,
          sectorCode: body.sectorCode,
          assessments: body.assessments ?? [],
          certifications: body.certifications ?? [],
          recommendedAssessmentId: body.recommendedAssessmentId ?? null,
        };
        setOrgDetail(detail);
        setSubjectName(body.organization?.name ?? "");
        setCountryCode(body.countryCode ?? 11);
        setSectorCode(body.sectorCode ?? 29);

        const activeAssessmentId =
          body.selectedAssessmentId ??
          assessmentId ??
          body.recommendedAssessmentId ??
          "";
        setSelectedAssessmentId(activeAssessmentId);

        const q = body.questionnaire;
        if (q) {
          setParsedQuestions(q.questions ?? []);
          setParsedResponses(q.responses ?? []);
          setEvidenceFiles(q.evidenceFiles ?? []);
        } else if (detail.assessments.length === 0) {
          setEvalError(
            "This organization has no assessments on file. Choose a different organization or add an assessment in the WCI platform.",
          );
        }
      } catch (err) {
        setEvalError(
          err instanceof Error ? err.message : "Failed to load organization",
        );
      } finally {
        setSupabaseLoading(false);
      }
    },
    [applyDemoOrganization],
  );

  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations]);

  const handleOrgChange = useCallback(
    (orgId: string) => {
      setSelectedOrgId(orgId);
      setSelectedAssessmentId("");
      if (orgId) loadOrganization(orgId);
      else {
        setOrgDetail(null);
        setParsedQuestions([]);
        setParsedResponses([]);
        setEvidenceFiles([]);
      }
    },
    [loadOrganization],
  );

  const handleAssessmentChange = useCallback(
    (assessmentId: string) => {
      setSelectedAssessmentId(assessmentId);
      if (selectedOrgId && assessmentId) {
        loadOrganization(selectedOrgId, assessmentId);
      }
    },
    [selectedOrgId, loadOrganization],
  );

  async function handleEvaluate() {
    if (!subjectName.trim()) {
      setEvalError(
        "Choose an organization from the list above to load their assessment data.",
      );
      return;
    }
    if (parsedQuestions.length === 0) {
      setEvalError(
        "No questionnaire data is loaded for this organization. Select an assessment that includes responses and evidence.",
      );
      return;
    }
    if (!isDemo && !isReady) {
      setEvalError(
        "Complete step 1: load an evaluation model before running. This usually takes 30–90 seconds.",
      );
      return;
    }

    setEvalError(null);
    setInsights(null);
    setAudit(null);
    setEvalStep("extract");

    if (isDemo) {
      const demoResult = await runDemoEvaluation({
        subjectName: subjectName.trim(),
        profileId: scoringContext.profileId,
        organisationCode: scoringContext.organisationCode,
        countryCode,
        sectorCode,
        onStep: setEvalStep,
      });
      setInsights(demoResult.insights);
      setAudit(demoResult.audit);
      setEvalStep("done");
      return;
    }

    const result = await runEvaluatePipeline({
      subjectName: subjectName.trim(),
      questions: parsedQuestions,
      responses: parsedResponses,
      evidenceFiles,
      profileId: scoringContext.profileId,
      modelId: activeModelId ?? selectedModel,
      organisationCode: scoringContext.organisationCode,
      countryCode: countryCode,
      sectorCode: sectorCode,
      completeJson,
      onStep: setEvalStep,
    });

    if (!result.ok) {
      setEvalError(formatPipelineError(result.error));
      setEvalStep("idle");
      return;
    }

    setInsights(result.insights);
    setAudit(result.audit);
    setEvalStep("done");
  }

  useEffect(() => {
    if (insights && resultsRef.current) {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      resultsRef.current.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "start",
      });
    }
  }, [insights]);

  const activePipelineIndex =
    evalStep === "extract"
      ? 0
      : evalStep === "score"
        ? 1
        : evalStep === "finalize"
          ? 2
          : -1;

  const stepLabel =
    evalStep === "extract"
      ? "Reviewing questionnaire evidence — this usually takes 30–90 seconds…"
      : evalStep === "score"
        ? "Scoring sustainability pillars…"
        : evalStep === "finalize"
          ? "Validating score against WCI scheme rules…"
          : null;

  const evaluating =
    isGenerating || (evalStep !== "idle" && evalStep !== "done");

  const questionnaireReady = parsedQuestions.length > 0;
  const evaluateBlockReasonId = "evaluate-block-reason";
  const evaluateBlockReason = evaluating
    ? null
    : !isDemo && !isReady
      ? "Complete step 1: load an evaluation model. This usually takes 30–90 seconds."
      : !selectedOrgId
        ? "Complete step 2: choose an organization to load their assessment questionnaire."
        : !questionnaireReady
          ? "Complete step 2: select an organization with questionnaire responses and evidence on file."
          : null;

  return (
    <div className="min-h-dvh bg-canvas">
      <AppNav
        actions={
          isReady && activeModelId ? (
            <span
              className="hidden items-center gap-1.5 rounded-full bg-success/15 px-2.5 py-1 text-xs font-medium text-emerald-900 sm:inline-flex"
              role="status"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden />
              Model ready
            </span>
          ) : undefined
        }
      />

      <main id="main-content" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <header className="mb-8">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-brand sm:text-3xl">
            WCI Responsibility Score Evaluator
          </h1>
          <p className="type-prose mt-2 text-base leading-relaxed text-text-muted">
            Load an assessment, run a provisional score locally, then review
            pillar breakdown and recommendations.
          </p>
        </header>

        <div className="flex flex-col gap-6">
          <section
            aria-labelledby="model-section-title"
            className="rounded-2xl border border-border bg-surface p-6 sm:p-8"
          >
            <WorkflowStepHeader
              step={1}
              done={isReady || isDemo}
              current={!isReady && !isDemo}
              id="model-section-title"
              title="Load evaluation model"
              description={
                isDemo
                  ? "Optional for demo — skip to step 3 for an instant sample report."
                  : "Runs locally in your browser. Allow 30–90 seconds to load."
              }
            />
            <div className="mt-6">
              <ModelControls
                layout="stacked"
                selectedModel={selectedModel}
                onModelChange={setSelectedModel}
                onLoad={() => load(selectedModel)}
                isLoading={isLoading}
                isReady={isReady}
                activeModelId={activeModelId}
              />
            </div>
            {error && (
              <p className="mt-4 text-sm text-danger" role="alert">
                {error}
              </p>
            )}
            {isLoading && progress && (
              <div className="mt-4" role="status" aria-live="polite">
                <div className="mb-1 flex justify-between text-xs text-text-muted">
                  <span className="truncate pr-2">{progress.text}</span>
                  <span className="tabular-nums">{progress.percent}%</span>
                </div>
                <div
                  className="h-1.5 overflow-hidden rounded-full bg-border"
                  role="progressbar"
                  aria-valuenow={progress.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Model loading progress"
                >
                  <div
                    className="motion-bar h-full rounded-full bg-accent"
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
              </div>
            )}
          </section>

          <section
            aria-labelledby="org-section-title"
            className="rounded-2xl border border-border bg-surface p-6 sm:p-8"
          >
            <WorkflowStepHeader
              step={2}
              done={questionnaireReady}
              current={!questionnaireReady && (isReady || isDemo || Boolean(selectedOrgId))}
              id="org-section-title"
              title="Select organization"
              description="Choose an organization to load its questionnaire."
            />

            <div className="mt-6 flex gap-2">
              <label htmlFor="org-select" className="sr-only">
                Organization
              </label>
              <select
                id="org-select"
                value={selectedOrgId}
                onChange={(e) => handleOrgChange(e.target.value)}
                disabled={supabaseLoading}
                className="min-h-[44px] flex-1 rounded-xl border border-border bg-canvas px-4 py-3 text-sm text-text outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/20 disabled:opacity-50"
              >
                <option value="">Select organization…</option>
                {organizations.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                    {o.id === DEMO_ORG_ID ? " · Demo" : ""}
                    {o.country ? ` · ${o.country}` : ""}
                    {o.assessmentCount === 0 ? " (no assessments)" : ""}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={fetchOrganizations}
                disabled={supabaseLoading}
                aria-label="Refresh organization list"
                className="motion-press motion-transition min-h-[44px] shrink-0 rounded-xl border border-border bg-canvas px-3 text-sm font-medium text-text-muted hover:border-brand/20 hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
              >
                {supabaseLoading ? "…" : "Refresh"}
              </button>
            </div>

            {organizations.length === 0 && !supabaseLoading && (
              <p className="mt-3 text-sm text-text-muted">
                No organizations found. Check{" "}
                <code className="rounded bg-canvas px-1 py-0.5 text-xs">
                  .env.local
                </code>{" "}
                and refresh.
              </p>
            )}

            {!isReady && !isDemo && selectedOrgId && !isDemoOrg(selectedOrgId) && (
              <p className="mt-3 text-sm text-text-muted">
                Load a model in step 1 to score live organizations.
              </p>
            )}

            {supabaseLoading && selectedOrgId && !orgDetail && (
              <p className="mt-3 text-sm text-text-muted" role="status">
                Loading questionnaire…
              </p>
            )}

            {orgDetail && (
              <div key={selectedOrgId} className="mt-4 space-y-4">
                {orgDetail.assessments.length > 0 ? (
                  <>
                    <label
                      htmlFor="assessment-select"
                      className="block text-sm font-medium text-text"
                    >
                      Assessment
                      <select
                        id="assessment-select"
                        value={selectedAssessmentId}
                        onChange={(e) => handleAssessmentChange(e.target.value)}
                        disabled={supabaseLoading}
                        className="mt-2 w-full rounded-xl border border-border bg-canvas px-4 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:opacity-50"
                      >
                        {orgDetail.assessments.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.programName ?? "Assessment"} · {a.status} ·{" "}
                            {a.responseCount} answers · {a.evidenceCount}{" "}
                            evidence
                            {a.id === orgDetail.recommendedAssessmentId
                              ? " (recommended)"
                              : ""}
                          </option>
                        ))}
                      </select>
                    </label>
                    {questionnaireReady && (
                      <>
                        <p className="text-sm text-text-muted" role="status">
                          <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-success align-middle" aria-hidden />
                          {parsedResponses.length}/{parsedQuestions.length} answers
                          · {evidenceFiles.length} evidence files · ready to score
                        </p>
                        <details className="rounded-xl border border-border bg-canvas text-sm">
                          <summary className="cursor-pointer px-4 py-3 font-medium text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                            Sector weighting:{" "}
                            {getProfileSummaryLabel(scoringContext.profileId)}
                          </summary>
                          <div className="border-t border-border px-4 pb-4 pt-3">
                            <WeightingProfilePanel
                              embedded
                              profileId={scoringContext.profileId}
                              organisationLabel={scoringContext.organisationLabel}
                            />
                          </div>
                        </details>
                      </>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-amber-800">
                    No assessments on file. Add one in the WCI platform or choose
                    a different organization.
                  </p>
                )}

                <OrgProfileDetails orgDetail={orgDetail} />
              </div>
            )}

            {isDemo && questionnaireReady && !insights && (
              <p className="mt-3 text-sm text-text-muted">
                Demo loaded — use step 3 to generate an instant report.
              </p>
            )}
          </section>

          <section
            aria-labelledby="eval-section-title"
            className="rounded-2xl border border-border bg-surface p-6 sm:p-8"
          >
            <WorkflowStepHeader
              step={3}
              done={Boolean(insights)}
              current={evaluating}
              id="eval-section-title"
              title="Run evaluation"
              description="Score each pillar from the loaded questionnaire and evidence."
            />

            <div className="mt-6 flex flex-col items-start gap-4">
              {evaluating && activePipelineIndex >= 0 && (
                <ol
                  className="flex w-full flex-col gap-2 sm:flex-row sm:gap-0"
                  aria-label="Evaluation progress"
                >
                  {EVAL_PIPELINE_STEPS.map((step, index) => {
                    const done = index < activePipelineIndex;
                    const active = index === activePipelineIndex;
                    return (
                      <li
                        key={step.id}
                        className={`motion-transition flex flex-1 flex-col border-border px-0 py-2 sm:border-l sm:px-4 first:sm:border-l-0 ${
                          active
                            ? "text-brand"
                            : done
                              ? "text-text"
                              : "text-text-muted"
                        }`}
                        aria-current={active ? "step" : undefined}
                      >
                        <span
                          className={`type-caps ${active ? "motion-pulse-soft" : ""}`}
                        >
                          {done ? "✓ " : active ? "→ " : ""}
                          {step.label}
                        </span>
                        <span className="mt-0.5 hidden text-xs sm:block">
                          {step.description}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}

              <button
                type="button"
                onClick={handleEvaluate}
                disabled={Boolean(evaluateBlockReason) || evaluating}
                aria-describedby={
                  evaluateBlockReason ? evaluateBlockReasonId : undefined
                }
                className="motion-press motion-transition min-h-[44px] rounded-xl bg-brand px-8 py-3 text-sm font-semibold text-white hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
              >
                {evaluating
                  ? "Evaluating…"
                  : isDemo
                    ? "Generate demo report"
                    : "Run evaluation"}
              </button>

              {evaluateBlockReason && (
                <p id={evaluateBlockReasonId} className="text-base text-text-muted">
                  {evaluateBlockReason}
                </p>
              )}

              {stepLabel && (
                <p className="text-sm font-medium text-text" role="status" aria-live="polite">
                  {stepLabel}
                </p>
              )}

              {evalError && (
                <div className="rounded-lg border border-red-200 bg-danger-bg px-4 py-3" role="alert">
                  <p className="text-sm text-danger">{evalError}</p>
                  {evalError.includes("organization") ||
                  evalError.includes("questionnaire") ? (
                    <p className="mt-1.5 text-xs text-text-muted">
                      Check step 2 — pick an organization with responses and
                      evidence on file, or try a different assessment.
                    </p>
                  ) : evalError.includes("model") ||
                    evalError.includes("Extraction") ||
                    evalError.includes("Scoring") ? (
                    <p className="mt-1.5 text-xs text-text-muted">
                      Try a larger model in step 1, or run the evaluation again.
                    </p>
                  ) : null}
                </div>
              )}
            </div>
          </section>

          {insights && (
            <section
              ref={resultsRef}
              aria-labelledby="results-section-title"
              className="scroll-mt-8"
            >
              <h2
                id="results-section-title"
                className="text-xl font-semibold tracking-[-0.02em] text-brand"
              >
                Results
              </h2>
              <div className="mt-6 space-y-8">
                <EvaluationReport insights={insights} />
                <Scorecard insights={insights} />
                {audit && <EvaluationAuditPanel audit={audit} />}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

type WorkflowStepHeaderProps = {
  step: number;
  title: string;
  description: string;
  id: string;
  done?: boolean;
  current?: boolean;
};

function WorkflowStepHeader({
  step,
  title,
  description,
  id,
  done,
  current,
}: WorkflowStepHeaderProps) {
  const status = done ? "complete" : current ? "current" : "upcoming";

  return (
    <div className="flex gap-4">
      <span
        className={`motion-transition flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
          status === "complete"
            ? "bg-success/15 text-emerald-900"
            : status === "current"
              ? "bg-brand/10 text-brand ring-2 ring-brand/20"
              : "bg-canvas text-text-muted ring-1 ring-border"
        }`}
        aria-hidden
      >
        {status === "complete" ? (
          <StatusCheck className="h-4 w-4 text-success" />
        ) : (
          step
        )}
      </span>
      <div className="min-w-0 flex-1">
        <h2 id={id} className="text-xl font-semibold tracking-[-0.02em] text-brand">
          {title}
        </h2>
        <p className="mt-1 text-base leading-relaxed text-text-muted">{description}</p>
      </div>
    </div>
  );
}

function formatPipelineError(error: string): string {
  if (error.startsWith("Extraction failed")) {
    return "The model could not read the questionnaire data. Try a larger model, or confirm the assessment has responses and evidence loaded.";
  }
  if (error.startsWith("Scoring failed")) {
    return "The model could not score the pillars from the extracted evidence. Try running again or switch to a larger model.";
  }
  return error;
}

function EvaluationAuditPanel({ audit }: { audit: EvaluateAudit }) {
  return (
    <details className="rounded-2xl border border-border bg-surface p-5 text-sm sm:p-6">
      <summary className="cursor-pointer font-medium text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
        Evaluation audit trail
      </summary>
      <p className="mt-3 text-base leading-relaxed text-text-muted">
        Raw model inputs and outputs for assessors reviewing how this provisional
        score was produced.
      </p>
      <div className="mt-4 space-y-4">
        <AuditBlock title="Extraction output" content={audit.extractionRaw} />
        <AuditBlock title="Scoring output" content={audit.scoringRaw} />
        <details className="rounded-xl border border-border bg-canvas p-4">
          <summary className="cursor-pointer font-medium text-text">
            Full extraction prompt
          </summary>
          <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap text-xs text-text-muted">
            {audit.extractionPrompt}
          </pre>
        </details>
        <details className="rounded-xl border border-border bg-canvas p-4">
          <summary className="cursor-pointer font-medium text-text">
            Full scoring prompt
          </summary>
          <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap text-xs text-text-muted">
            {audit.scoringPrompt}
          </pre>
        </details>
      </div>
    </details>
  );
}

function AuditBlock({ title, content }: { title: string; content: string }) {
  let formatted = content;
  try {
    formatted = JSON.stringify(JSON.parse(content), null, 2);
  } catch {
    // keep raw string
  }
  return (
    <div className="rounded-xl border border-border bg-canvas p-4">
      <p className="mb-2 font-medium text-text">{title}</p>
      <pre className="max-h-48 overflow-auto whitespace-pre-wrap text-xs text-text-muted">
        {formatted}
      </pre>
    </div>
  );
}

function OrgProfileDetails({ orgDetail }: { orgDetail: OrganizationDetail }) {
  const { organization, certifications } = orgDetail;
  const hasProfile =
    organization.country ||
    organization.industry ||
    organization.status ||
    certifications.length > 0;

  if (!hasProfile) return null;

  return (
    <details className="text-sm">
      <summary className="cursor-pointer font-medium text-text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
        Organization profile
      </summary>
      <dl className="mt-3 space-y-1.5 text-text-muted">
        {organization.status && (
          <div className="flex gap-2">
            <dt className="font-medium text-text">Status</dt>
            <dd className="capitalize">{organization.status}</dd>
          </div>
        )}
        {organization.country && (
          <div className="flex gap-2">
            <dt className="font-medium text-text">Country</dt>
            <dd>{organization.country}</dd>
          </div>
        )}
        {organization.industry && (
          <div className="flex gap-2">
            <dt className="font-medium text-text">Industry</dt>
            <dd>{organization.industry}</dd>
          </div>
        )}
      </dl>
      {certifications.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {certifications.map((c) => (
            <CertBadge key={c.id} cert={c} />
          ))}
        </div>
      )}
    </details>
  );
}

function CertBadge({ cert }: { cert: OrganizationCertificationSummary }) {
  const certified = cert.outcome === "certified";
  const label = cert.certId ?? cert.status;
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${
        certified
          ? "bg-success/15 text-emerald-900"
          : "bg-canvas text-text-muted ring-1 ring-border"
      }`}
      title={certified ? "Certified" : "Not certified"}
    >
      <span className="sr-only">
        {certified ? "Certified: " : "Not certified: "}
      </span>
      {label}
      {cert.platformPercent != null ? ` · ${cert.platformPercent}%` : ""}
    </span>
  );
}
