"use client";
import * as React from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "dark" | "ghost" | "outline" | "soft";
type Size = "sm" | "md" | "lg";

export function Button({
  variant = "outline",
  size = "md",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
}) {
  const sizeClass =
    size === "sm"
      ? "h-8 px-3 text-[13px]"
      : size === "lg"
      ? "h-11 px-5 text-[15px]"
      : "h-10 px-4 text-[14px]";

  const variantClass =
    variant === "primary"
      ? "bg-brand text-white hover:bg-brand-hover"
      : variant === "dark"
      ? "bg-ink text-white hover:bg-black"
      : variant === "ghost"
      ? "text-ink-soft hover:bg-bg-card hover:text-ink"
      : variant === "soft"
      ? "bg-brand-soft text-brand hover:bg-brand/10"
      : "border border-line bg-bg-card text-ink hover:border-ink/20";

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-btn font-medium transition disabled:cursor-not-allowed disabled:opacity-50",
        sizeClass,
        variantClass,
        className
      )}
      {...props}
    />
  );
}
