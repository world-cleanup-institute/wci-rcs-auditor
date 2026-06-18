"use client";

import { useRotatingTip } from "@/hooks/useRotatingTip";

type Props = {
  active: boolean;
  tips: readonly string[];
  className?: string;
};

export function RotatingTip({ active, tips, className = "" }: Props) {
  const tip = useRotatingTip(active, tips);
  if (!active || !tip) return null;

  return (
    <p
      key={tip}
      className={`motion-fade-in text-xs text-text-muted ${className}`}
    >
      {tip}
    </p>
  );
}
