"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Edit3, ExternalLink } from "lucide-react";
import { setTitle } from "@/app/app/remix/[id]/actions";
import { cn } from "@/lib/cn";

export function DetailHeader({
  id,
  title,
  status,
  sourceUrl,
  sourcePlatform
}: {
  id: string;
  title: string;
  status: string;
  sourceUrl: string | null;
  sourcePlatform: string | null;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(title);
  const [, startTransition] = useTransition();

  useEffect(() => setDraft(title), [title]);

  const save = () => {
    if (draft.trim() === title) {
      setEditing(false);
      return;
    }
    startTransition(async () => {
      await setTitle(id, draft);
      setEditing(false);
    });
  };

  const statusInfo =
    status === "done"
      ? { label: "완료", className: "bg-success-soft text-success" }
      : status === "working"
        ? { label: "작업중", className: "bg-amber-100 text-amber-600" }
        : { label: "초안", className: "bg-bg-subtle text-ink-soft" };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Link
          href="/app/remix"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-soft transition hover:bg-bg-subtle"
          aria-label="목록으로"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>

        {editing ? (
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={save}
            onKeyDown={(e) => {
              if (e.key === "Enter") save();
              if (e.key === "Escape") {
                setDraft(title);
                setEditing(false);
              }
            }}
            className="min-w-0 flex-1 rounded-btn border border-line bg-white px-3 py-1.5 text-[20px] font-bold outline-none focus:border-violet-300 focus:ring-2 focus:ring-violet-200"
          />
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="group inline-flex min-w-0 items-center gap-1.5 truncate text-left text-[20px] font-bold text-ink"
          >
            <span className="truncate">{title}</span>
            <Edit3 className="h-3.5 w-3.5 shrink-0 text-ink-mute opacity-0 transition group-hover:opacity-100" />
          </button>
        )}

        <span
          className={cn(
            "rounded-pill px-2.5 py-0.5 text-[11px] font-bold",
            statusInfo.className
          )}
        >
          {statusInfo.label}
        </span>

        {sourceUrl && (
          <a
            href={sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1 rounded-pill bg-bg-subtle px-2.5 py-0.5 text-[11.5px] font-semibold text-ink-soft hover:bg-line sm:inline-flex"
          >
            {sourcePlatform ?? "원본"}
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>

      <div className="flex items-center gap-2">
        {editing && (
          <button
            type="button"
            onClick={save}
            className="inline-flex items-center gap-1 rounded-btn bg-violet-600 px-3 py-1.5 text-[12.5px] font-semibold text-white hover:bg-violet-700"
          >
            <Check className="h-3.5 w-3.5" />
            저장
          </button>
        )}
      </div>
    </div>
  );
}
