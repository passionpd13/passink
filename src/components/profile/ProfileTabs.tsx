"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/cn";
import { PROFILE_TABS, type ProfileTabKey } from "./tab-keys";

export function ProfileTabs({ active }: { active: ProfileTabKey }) {
  const params = useSearchParams();

  return (
    <nav className="flex items-center justify-center gap-8 border-b border-line">
      {PROFILE_TABS.map((t) => {
        const next = new URLSearchParams(params?.toString() ?? "");
        next.set("tab", t.key);
        const isActive = active === t.key;
        return (
          <Link
            key={t.key}
            href={`?${next.toString()}`}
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
