"use client";

import { MODELS } from "@/lib/models";

type Props = {
  selectedModel: string;
  onModelChange: (id: string) => void;
  onLoad: () => void;
  isLoading: boolean;
  isReady: boolean;
  activeModelId: string | null;
  /** Compact inline controls for nav bars. */
  compact?: boolean;
  /** Full-width stacked layout for workflow panels. */
  layout?: "inline" | "stacked";
};

export function ModelControls({
  selectedModel,
  onModelChange,
  onLoad,
  isLoading,
  isReady,
  activeModelId,
  compact,
  layout = "inline",
}: Props) {
  const stacked = layout === "stacked";
  const modelReady = isReady && activeModelId === selectedModel;
  const selectedNote = MODELS.find((m) => m.id === selectedModel)?.note;

  const selectClass = stacked
    ? "w-full min-h-[44px] rounded-xl border border-border bg-canvas px-4 py-2.5 text-sm text-text outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/20 disabled:opacity-50"
    : `min-h-[44px] truncate rounded-lg border border-border bg-surface text-text outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/20 disabled:opacity-50 ${
        compact ? "max-w-[40vw] px-2 text-xs" : "max-w-[50vw] px-3 text-sm"
      }`;

  const buttonClass = stacked
    ? "motion-press motion-transition min-h-[44px] shrink-0 rounded-xl bg-brand px-6 text-sm font-semibold text-white hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 sm:self-end"
    : `motion-press motion-transition min-h-[44px] shrink-0 rounded-lg bg-brand font-medium text-white hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 ${
        compact ? "px-3 text-xs" : "px-4 text-sm"
      }`;

  const controls = (
    <>
      {stacked ? (
        <div className="min-w-0 flex-1">
          <label htmlFor="model-select" className="mb-2 block text-base font-medium text-text">
            Evaluation model
          </label>
          <select
            id="model-select"
            value={selectedModel}
            onChange={(e) => onModelChange(e.target.value)}
            disabled={isLoading}
            className={selectClass}
          >
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <select
          value={selectedModel}
          onChange={(e) => onModelChange(e.target.value)}
          disabled={isLoading}
          aria-label="Evaluation model"
          className={selectClass}
        >
          {MODELS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      )}
      <button
        type="button"
        onClick={onLoad}
        disabled={isLoading || modelReady}
        className={buttonClass}
      >
        {isLoading
          ? "Loading…"
          : modelReady
            ? "Model ready"
            : "Load model"}
      </button>
    </>
  );

  if (stacked) {
    return (
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          {controls}
        </div>
        {selectedNote && (
          <p className="text-xs text-text-muted">{selectedNote}</p>
        )}
        {modelReady && activeModelId && (
          <p
            className="motion-fade-in flex items-center gap-2 text-sm text-text"
            role="status"
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-success"
              aria-hidden
            />
            <span>
              {MODELS.find((m) => m.id === activeModelId)?.label ??
                activeModelId}{" "}
              is loaded — scoring runs entirely on your device.
            </span>
          </p>
        )}
      </div>
    );
  }

  return <>{controls}</>;
}
