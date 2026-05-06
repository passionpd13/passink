"use client";

import { cn } from "@/lib/cn";

export function Toggle({
  checked,
  onChange,
  ariaLabel,
  size = "md"
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel?: string;
  size?: "sm" | "md";
}) {
  const dim = size === "sm" ? "h-5 w-9 p-0.5" : "h-6 w-11 p-0.5";
  const knob = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={cn(
        "inline-flex shrink-0 items-center rounded-pill transition",
        dim,
        checked ? "justify-end bg-brand" : "justify-start bg-line"
      )}
    >
      <span className={cn("rounded-full bg-white shadow-card", knob)} />
    </button>
  );
}
