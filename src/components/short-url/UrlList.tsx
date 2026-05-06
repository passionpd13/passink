"use client";

import { useState, useTransition } from "react";
import { Check, Copy, ExternalLink, ListOrdered, Trash2 } from "lucide-react";
import { deleteShortUrl } from "@/app/app/short-url/actions";
import { SHORT_DOMAIN } from "@/lib/short-url";
import { cn } from "@/lib/cn";

type Row = {
  id: string;
  code: string;
  target: string;
  title: string | null;
  isCoupang: boolean;
  clicks: number;
  createdAt: Date | string;
};

export function UrlList({ items }: { items: Row[] }) {
  return (
    <div className="mx-auto mt-10 max-w-[760px]">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[15px] font-bold text-ink">내 단축URL</h2>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-pill px-2 py-1 text-[12px] font-semibold text-brand hover:bg-brand-soft"
        >
          <ListOrdered className="h-3.5 w-3.5" />
          더보기 [전체보기]
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-card border border-line bg-white py-10 text-center text-[13px] text-ink-mute">
          생성된 단축URL이 없습니다.
        </div>
      ) : (
        <ul className="space-y-2">
          {items.map((row) => (
            <UrlRow key={row.id} row={row} />
          ))}
        </ul>
      )}
    </div>
  );
}

function UrlRow({ row }: { row: Row }) {
  const display = `${SHORT_DOMAIN}/${row.code}`;
  const [copied, setCopied] = useState(false);
  const [, startTransition] = useTransition();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${display}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* ignore */
    }
  };

  const remove = () => {
    if (!confirm("이 단축URL을 삭제할까요?")) return;
    startTransition(() => {
      void deleteShortUrl(row.id);
    });
  };

  return (
    <li className="flex items-center gap-3 rounded-card border border-line bg-white p-3 shadow-card">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-[13.5px] font-bold text-brand">{display}</span>
          {row.isCoupang && (
            <span className="rounded-pill bg-danger-soft px-1.5 py-0.5 text-[10px] font-bold text-danger">
              쿠팡
            </span>
          )}
        </div>
        <div className="mt-0.5 truncate text-[12px] text-ink-mute">{row.target}</div>
      </div>

      <div className="hidden text-right text-[11.5px] text-ink-mute sm:block">
        <div className="font-semibold text-ink">{row.clicks}</div>
        <div>클릭</div>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={copy}
          aria-label="복사"
          className={cn(
            "grid h-8 w-8 place-items-center rounded-full transition",
            copied ? "bg-success-soft text-success" : "text-ink-soft hover:bg-bg-subtle"
          )}
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </button>
        <a
          href={`/r/${row.code}`}
          target="_blank"
          rel="noreferrer"
          aria-label="열기"
          className="grid h-8 w-8 place-items-center rounded-full text-ink-soft transition hover:bg-bg-subtle"
        >
          <ExternalLink className="h-4 w-4" />
        </a>
        <button
          type="button"
          onClick={remove}
          aria-label="삭제"
          className="grid h-8 w-8 place-items-center rounded-full text-ink-soft transition hover:bg-danger-soft hover:text-danger"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </li>
  );
}
