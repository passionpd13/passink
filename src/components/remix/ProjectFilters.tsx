"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";

export type ProjectFilter = "all" | "working" | "done";

export function ProjectFilters({
  active,
  counts
}: {
  active: ProjectFilter;
  counts: { all: number; working: number; done: number };
}) {
  const params = useSearchParams();
  const make = (f: ProjectFilter) => {
    const next = new URLSearchParams(params?.toString() ?? "");
    if (f === "all") next.delete("filter");
    else next.set("filter", f);
    const q = next.toString();
    return q ? `?${q}` : "";
  };

  const items: { v: ProjectFilter; label: string; n: number }[] = [
    { v: "all", label: "전체", n: counts.all },
    { v: "working", label: "작업중", n: counts.working },
    { v: "done", label: "작업완료", n: counts.done }
  ];

  return (
    <div className="flex items-center gap-1 border-b border-line">
      {items.map((it) => {
        const isActive = active === it.v;
        return (
          <Link
            key={it.v}
            href={make(it.v)}
            scroll={false}
            className={cn(
              "relative -mb-px px-3 py-2.5 text-[13.5px] transition",
              isActive
                ? "font-semibold text-ink"
                : "font-medium text-ink-mute hover:text-ink"
            )}
          >
            {it.label} <span className="text-ink-mute">({it.n})</span>
            {isActive && <span className="absolute inset-x-3 -bottom-px h-0.5 bg-violet-500" />}
          </Link>
        );
      })}
      <button
        type="button"
        className="ml-2 inline-flex items-center gap-1 rounded-btn border border-violet-200 bg-violet-50 px-2.5 py-1 text-[12px] font-semibold text-violet-700 hover:bg-violet-100"
      >
        <Plus className="h-3 w-3" />
        추가
      </button>
    </div>
  );
}
