"use client";

import { useState, useTransition } from "react";
import { Sparkles, Ticket, Trash2, Trophy } from "lucide-react";
import { Toggle } from "@/components/ui/Toggle";
import { createRaffle, deleteRaffle, drawRaffle } from "@/app/app/instagram/actions";

type RaffleRow = {
  id: string;
  postUrl: string;
  rule: string;
  comments: string;
  winners: string;
  status: string;
  createdAt: Date | string;
};

export function RaffleTab({ items }: { items: RaffleRow[] }) {
  const [postUrl, setPostUrl] = useState("");
  const [keyword, setKeyword] = useState("");
  const [dedupe, setDedupe] = useState(true);
  const [winnerCount, setWinnerCount] = useState(3);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const create = () => {
    setError(null);
    startTransition(async () => {
      const res = await createRaffle({
        postUrl,
        keyword,
        dedupe,
        winnerCount
      });
      if (!res.ok) setError(res.error);
      else setPostUrl("");
    });
  };

  return (
    <div className="space-y-5">
      <section className="rounded-card border border-line bg-white p-5 shadow-card">
        <h3 className="flex items-center gap-2 text-[14px] font-bold text-ink">
          <Ticket className="h-4 w-4 text-amber-500" />
          새 추첨 만들기
        </h3>
        <p className="mt-1 text-[12.5px] text-ink-mute">
          게시물 URL을 입력하면 댓글을 가져오고, 키워드/중복 규칙으로 공정하게 추첨합니다.
        </p>
        <div className="mt-4 space-y-3">
          <input
            value={postUrl}
            onChange={(e) => setPostUrl(e.target.value)}
            placeholder="https://www.instagram.com/p/..."
            className="w-full rounded-btn border border-line bg-bg-subtle px-3 py-2.5 text-[13.5px] outline-none focus:border-brand focus:bg-white"
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="키워드 (선택)"
              className="rounded-btn border border-line bg-bg-subtle px-3 py-2 text-[13px] outline-none focus:border-brand focus:bg-white"
            />
            <label className="flex items-center justify-between gap-2 rounded-btn border border-line bg-bg-subtle px-3 py-2 text-[13px]">
              <span className="text-ink-soft">중복 제거</span>
              <Toggle checked={dedupe} onChange={setDedupe} size="sm" />
            </label>
            <label className="flex items-center gap-2 rounded-btn border border-line bg-bg-subtle px-3 py-2 text-[13px]">
              <span className="text-ink-soft">당첨자</span>
              <input
                type="number"
                min={1}
                max={50}
                value={winnerCount}
                onChange={(e) => setWinnerCount(Math.max(1, Number(e.target.value) || 1))}
                className="w-12 rounded bg-white px-1 py-1 text-right outline-none focus:ring-2 focus:ring-brand/20"
              />
              <span className="text-ink-mute">명</span>
            </label>
          </div>
        </div>
        {error && <p className="mt-2 text-[12.5px] text-danger">{error}</p>}
        <button
          type="button"
          onClick={create}
          disabled={pending}
          className="mt-4 rounded-btn bg-ink px-5 py-2.5 text-[13.5px] font-semibold text-white transition hover:bg-ink/90 disabled:opacity-60"
        >
          {pending ? "준비 중..." : "댓글 수집 (데모)"}
        </button>
      </section>

      <section className="space-y-2">
        {items.length === 0 ? (
          <div className="rounded-card border border-dashed border-line py-14 text-center text-[13px] text-ink-mute">
            아직 만들어진 추첨이 없습니다.
          </div>
        ) : (
          items.map((r) => <RaffleRowCard key={r.id} row={r} />)
        )}
      </section>
    </div>
  );
}

function RaffleRowCard({ row }: { row: RaffleRow }) {
  const [, startTransition] = useTransition();
  const rule = JSON.parse(row.rule || "{}") as {
    keyword?: string;
    dedupe?: boolean;
    winners?: number;
  };
  const comments = JSON.parse(row.comments || "[]") as {
    username: string;
    text: string;
  }[];
  const winners = JSON.parse(row.winners || "[]") as {
    username: string;
    text: string;
  }[];

  return (
    <div className="rounded-card border border-line bg-white p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="truncate text-[12.5px] font-mono text-ink-soft">{row.postUrl}</div>
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11.5px] text-ink-mute">
            <span>댓글 {comments.length}</span>
            {rule.keyword && <span>키워드: {rule.keyword}</span>}
            {rule.dedupe !== false && <span>중복제거</span>}
            <span>당첨 {rule.winners ?? 3}명</span>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          {row.status !== "drawn" && (
            <button
              type="button"
              onClick={() =>
                startTransition(() => {
                  void drawRaffle(row.id);
                })
              }
              className="inline-flex items-center gap-1 rounded-btn bg-amber-500 px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-amber-600"
            >
              <Sparkles className="h-3.5 w-3.5" />
              추첨하기
            </button>
          )}
          <button
            type="button"
            aria-label="삭제"
            onClick={() => {
              if (!confirm("이 추첨을 삭제할까요?")) return;
              startTransition(() => void deleteRaffle(row.id));
            }}
            className="grid h-7 w-7 place-items-center self-end rounded-full text-ink-soft hover:bg-danger-soft hover:text-danger"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {winners.length > 0 && (
        <div className="mt-3 rounded-btn bg-amber-50 p-3">
          <div className="mb-2 flex items-center gap-1.5 text-[12.5px] font-bold text-amber-700">
            <Trophy className="h-3.5 w-3.5" />
            당첨자
          </div>
          <div className="flex flex-wrap gap-1.5">
            {winners.map((w, i) => (
              <span
                key={`${w.username}-${i}`}
                className="rounded-pill bg-white px-2.5 py-0.5 text-[12px] font-semibold text-amber-700 shadow-sm"
              >
                @{w.username}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
