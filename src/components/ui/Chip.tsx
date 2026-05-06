"use client";
import * as React from "react";
import { cn } from "@/lib/cn";

export function Chip({
  active,
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition",
        active
          ? "bg-ink text-white"
          : "border border-line bg-bg-card text-ink-soft hover:border-ink/20 hover:text-ink",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Tag({
  children,
  className
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border border-line bg-bg-soft px-2 py-0.5 text-[11px] font-medium text-ink-soft",
        className
      )}
    >
      {children}
    </span>
  );
}
