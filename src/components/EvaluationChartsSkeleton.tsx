export function EvaluationChartsSkeleton() {
  return (
    <div
      className="grid gap-6 lg:grid-cols-2"
      aria-busy="true"
      aria-label="Loading evaluation charts"
    >
      {[0, 1].map((key) => (
        <div
          key={key}
          className="h-[360px] rounded-2xl border border-border bg-surface p-6"
        >
          <div className="h-4 w-28 rounded bg-canvas motion-safe:animate-pulse" />
          <div className="mt-6 h-[280px] rounded-xl bg-canvas motion-safe:animate-pulse" />
        </div>
      ))}
    </div>
  );
}
