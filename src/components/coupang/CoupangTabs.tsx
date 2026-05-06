"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/cn";
import { COUPANG_TABS, type CoupangTabKey } from "./tab-keys";

export function CoupangTabs({ active }: { active: CoupangTabKey }) {
  const params = useSearchParams();
  const make = (k: CoupangTabKey) => {
    const next = new URLSearchParams(params?.toString() ?? "");
    next.set("tab", k);
    return `?${next.toString()}`;
  };

  return (
    <nav className="flex items-center justify-center gap-8 border-b border-line">
      {COUPANG_TABS.map((t) => {
        const isActive = active === t.key;
        return (
          <Link
            key={t.key}
            href={make(t.key)}
            scroll={false}
            className={cn(
              "relative -mb-px py-3 text-[14px] transition",
              isActive
                ? "font-semibold text-ink"
                : "font-medium text-ink-mute hover:text-ink"
            )}
          >
            {t.label}
            {isActive && (
              <span className="absolute inset-x-0 -bottom-px h-0.5 bg-ink" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
