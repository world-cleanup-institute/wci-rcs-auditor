import { useEffect, useState } from "react";

export function useRotatingTip(
  active: boolean,
  tips: readonly string[],
  intervalMs = 7000,
): string {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active) {
      setIndex(0);
      return;
    }
    if (tips.length <= 1) return;

    const id = setInterval(
      () => setIndex((i) => (i + 1) % tips.length),
      intervalMs,
    );
    return () => clearInterval(id);
  }, [active, tips, intervalMs]);

  return tips[index] ?? tips[0] ?? "";
}
