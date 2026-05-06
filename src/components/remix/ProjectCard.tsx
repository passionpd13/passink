"use client";

import Link from "next/link";
import { useTransition } from "react";
import { CheckCircle2, Clock, FileText, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { deleteProject, setProjectStatus } from "@/app/app/remix/actions";

type Row = {
  id: string;
  title: string;
  status: string;
  sourceUrl: string | null;
  sourcePlatform: string | null;
  sourceThumbColor: string;
  coverEmoji: string;
  createdAt: Date | string;
};

const PLATFORM_LABEL: Record<string, string> = {
  taobao: "타오바오",
  "1688": "1688",
  douyin: "도우인",
  tiktok: "TikTok",
  instagram: "Instagram"
};

export function ProjectCard({ row }: { row: Row }) {
  const [, startTransition] = useTransition();
  const onDelete = () => {
    if (!confirm("이 프로젝트를 삭제할까요?")) return;
    startTransition(() => void deleteProject(row.id));
  };
  const onComplete = () => {
    startTransition(() => void setProjectStatus(row.id, "done"));
  };

  const statusInfo =
    row.status === "done"
      ? { label: "완료", icon: <CheckCircle2 className="h-3 w-3" />, className: "bg-success-soft text-success" }
      : row.status === "working"
        ? { label: "작업중", icon: <Clock className="h-3 w-3" />, className: "bg-amber-100 text-amber-600" }
        : { label: "초안", icon: <FileText className="h-3 w-3" />, className: "bg-bg-subtle text-ink-soft" };

  const platformLabel = row.sourcePlatform
    ? PLATFORM_LABEL[row.sourcePlatform] ?? row.sourcePlatform
    : "직접 만들기";

  return (
    <article className="group flex flex-col overflow-hidden rounded-card border border-line bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-cardHover">
      <Link
        href={`/app/remix/${row.id}`}
        className="relative block aspect-[9/13] w-full"
        style={{ background: row.sourceThumbColor }}
      >
        <span className="absolute inset-0 grid place-items-center text-[64px]">{row.coverEmoji}</span>
        <span
          className={cn(
            "absolute left-2 top-2 inline-flex items-center gap-1 rounded-pill px-2 py-0.5 text-[10px] font-bold",
            statusInfo.className
          )}
        >
          {statusInfo.icon}
          {statusInfo.label}
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <Link
          href={`/app/remix/${row.id}`}
          className="line-clamp-2 text-[13.5px] font-bold text-ink hover:text-violet-700"
        >
          {row.title}
        </Link>
        <div className="text-[11.5px] text-ink-mute">{platformLabel}</div>
        <div className="mt-auto flex items-center justify-between pt-2">
          {row.status !== "done" ? (
            <button
              type="button"
              onClick={onComplete}
              className="inline-flex items-center gap-1 rounded-btn bg-violet-50 px-2.5 py-1 text-[11.5px] font-semibold text-violet-700 hover:bg-violet-100"
            >
              완료 처리
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11.5px] text-success">
              <CheckCircle2 className="h-3 w-3" />
              완료됨
            </span>
          )}
          <button
            type="button"
            onClick={onDelete}
            aria-label="삭제"
            className="grid h-7 w-7 place-items-center rounded-full text-ink-soft opacity-0 transition group-hover:opacity-100 hover:bg-danger-soft hover:text-danger"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
