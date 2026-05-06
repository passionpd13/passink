"use client";

import { Plus, ArrowRight } from "lucide-react";

export type ChannelChip = {
  id: string;
  handle: string;
  initials: string;
  color: string;
  hasNew?: boolean;
};

export function FavoriteChannelsRow({
  channels,
  newCount
}: {
  channels: ChannelChip[];
  newCount: number;
}) {
  return (
    <section className="rounded-card border border-line bg-brand-soft/40 p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-baseline gap-2">
          <h3 className="text-[15px] font-semibold">즐겨찾기 채널의 새 Reels</h3>
          <span className="text-[13px] font-semibold text-brand">· {newCount}</span>
        </div>
        <button className="flex items-center gap-1 text-[12px] font-medium text-ink-soft hover:text-ink">
          전체 보기
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex items-start gap-5 overflow-x-auto pb-1">
        {channels.map((c) => (
          <button
            key={c.id}
            className="flex w-16 shrink-0 flex-col items-center gap-1.5"
          >
            <span
              className={`grid h-14 w-14 place-items-center rounded-full text-[13px] font-bold ${c.hasNew ? "ring-2 ring-brand ring-offset-2 ring-offset-bg" : ""}`}
              style={{ background: c.color, color: "#1F1D1A" }}
            >
              {c.initials}
            </span>
            <span className="w-full truncate text-center text-[11px] font-medium text-ink-soft">
              {c.handle}
            </span>
          </button>
        ))}
        <button className="flex w-16 shrink-0 flex-col items-center gap-1.5">
          <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-dashed border-ink/20 text-ink-mute hover:border-ink/40 hover:text-ink">
            <Plus className="h-5 w-5" />
          </span>
          <span className="text-[11px] font-medium text-ink-mute">추가</span>
        </button>
      </div>
    </section>
  );
}
