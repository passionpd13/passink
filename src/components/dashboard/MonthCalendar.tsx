"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Settings } from "lucide-react";
import { cn } from "@/lib/cn";

type Holiday = { date: string; name: string };

const KR_HOLIDAYS_2026: Holiday[] = [
  { date: "2026-01-01", name: "신정" },
  { date: "2026-02-16", name: "설날" },
  { date: "2026-02-17", name: "설날" },
  { date: "2026-02-18", name: "설날" },
  { date: "2026-03-01", name: "삼일절" },
  { date: "2026-05-05", name: "어린이날" },
  { date: "2026-05-24", name: "부처님 오신 날" },
  { date: "2026-06-06", name: "현충일" },
  { date: "2026-08-15", name: "광복절" },
  { date: "2026-09-24", name: "추석" },
  { date: "2026-09-25", name: "추석" },
  { date: "2026-09-26", name: "추석" },
  { date: "2026-10-03", name: "개천절" },
  { date: "2026-10-09", name: "한글날" },
  { date: "2026-12-25", name: "성탄절" }
];

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function ymd(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function buildGrid(year: number, month: number) {
  const first = new Date(year, month, 1);
  const startWeekday = first.getDay();
  const start = new Date(year, month, 1 - startWeekday);

  const cells: { date: Date; inMonth: boolean }[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    cells.push({ date: d, inMonth: d.getMonth() === month });
  }
  return cells;
}

type ViewMode = "month" | "week" | "list";

export function MonthCalendar() {
  const today = useMemo(() => new Date(), []);
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [scope, setScope] = useState<"all" | "public">("all");
  const [view, setView] = useState<ViewMode>("month");

  const cells = useMemo(
    () => buildGrid(cursor.getFullYear(), cursor.getMonth()),
    [cursor]
  );

  const holidayMap = useMemo(() => {
    const m = new Map<string, string>();
    KR_HOLIDAYS_2026.forEach((h) => m.set(h.date, h.name));
    return m;
  }, []);

  const todayKey = ymd(today);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="inline-flex rounded-pill bg-bg-subtle p-0.5">
          {(
            [
              { v: "all", label: "전체" },
              { v: "public", label: "링크공개" }
            ] as const
          ).map((opt) => (
            <button
              key={opt.v}
              type="button"
              onClick={() => setScope(opt.v)}
              className={cn(
                "rounded-pill px-3.5 py-1.5 text-[12.5px] font-medium transition",
                scope === opt.v
                  ? "bg-white text-ink shadow-sm"
                  : "text-ink-mute hover:text-ink"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-[12.5px] text-ink-mute">
            <span className="h-1.5 w-1.5 rounded-full bg-ink-mute" />
            오늘 일정이 없습니다
          </span>
          <button
            type="button"
            aria-label="설정"
            className="grid h-8 w-8 place-items-center rounded-full text-ink-soft transition hover:bg-bg-subtle"
          >
            <Settings className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-btn bg-brand px-3 py-1.5 text-[13px] font-semibold text-white transition hover:bg-brand-hover"
          >
            <Plus className="h-4 w-4" />
            새 일정
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() =>
              setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))
            }
            className="grid h-8 w-8 place-items-center rounded-full text-ink-soft transition hover:bg-bg-subtle"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))
            }
            className="grid h-8 w-8 place-items-center rounded-full text-ink-soft transition hover:bg-bg-subtle"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setCursor(new Date(today.getFullYear(), today.getMonth(), 1))}
            className="ml-1 rounded-pill bg-bg-subtle px-3 py-1 text-[12.5px] font-medium text-ink-soft transition hover:bg-line"
          >
            오늘
          </button>
        </div>

        <div className="text-[18px] font-bold text-ink">
          {cursor.getFullYear()}년 {cursor.getMonth() + 1}월
        </div>

        <div className="inline-flex rounded-pill bg-bg-subtle p-0.5">
          {(
            [
              { v: "month", label: "월간" },
              { v: "week", label: "주간" },
              { v: "list", label: "목록" }
            ] as const
          ).map((opt) => (
            <button
              key={opt.v}
              type="button"
              onClick={() => setView(opt.v)}
              className={cn(
                "rounded-pill px-3.5 py-1.5 text-[12.5px] font-medium transition",
                view === opt.v
                  ? "bg-white text-ink shadow-sm"
                  : "text-ink-mute hover:text-ink"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-card border border-line">
        <div className="grid grid-cols-7 border-b border-line bg-white">
          {WEEKDAYS.map((d) => (
            <div
              key={d}
              className="py-2 text-center text-[12.5px] font-medium text-ink-mute"
            >
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {cells.map(({ date, inMonth }, i) => {
            const key = ymd(date);
            const isToday = key === todayKey;
            const holiday = holidayMap.get(key);
            const weekday = date.getDay();
            const isLastRow = i >= 35;
            const isLastCol = (i + 1) % 7 === 0;
            return (
              <div
                key={key}
                className={cn(
                  "relative h-[110px] border-line p-2",
                  !isLastRow && "border-b",
                  !isLastCol && "border-r",
                  isToday && "ring-2 ring-inset ring-brand/30"
                )}
              >
                <div className="flex items-center justify-end">
                  <span
                    className={cn(
                      "grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-[12.5px] font-medium",
                      isToday
                        ? "bg-brand text-white"
                        : !inMonth
                          ? "text-ink-mute/50"
                          : weekday === 0
                            ? "text-rose-500"
                            : weekday === 6
                              ? "text-blue-500"
                              : "text-ink"
                    )}
                  >
                    {date.getDate()}
                  </span>
                </div>
                {holiday && inMonth && (
                  <div className="mt-1 flex items-center gap-1 text-[11px] text-ink-mute">
                    <span>🇰🇷</span>
                    <span className="truncate">{holiday}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
