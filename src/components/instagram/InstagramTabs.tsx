"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/cn";
import { IG_TABS, type IgTabKey } from "./tab-keys";

export function InstagramTabs({ active }: { active: IgTabKey }) {
  const params = useSearchParams();
  const make = (k: IgTabKey) => {
    const next = new URLSearchParams(params?.toString() ?? "");
    next.set("tab", k);
    return `?${next.toString()}`;
  };
  return (
    <nav className="flex items-center justify-center gap-8 border-b border-line">
      {IG_TABS.map((t) => {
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
