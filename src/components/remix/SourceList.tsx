type SourceItem = { key: string; label: string; emoji: string; bg: string };

const VIDEO_SOURCES: SourceItem[] = [
  { key: "taobao", label: "타오바오", emoji: "淘", bg: "bg-orange-500" },
  { key: "1688", label: "1688", emoji: "1688", bg: "bg-orange-400" },
  { key: "tiktok", label: "TikTok", emoji: "🎵", bg: "bg-zinc-900" }
];

const COMMERCE_SOURCES: SourceItem[] = [
  { key: "coupang", label: "쿠팡", emoji: "C", bg: "bg-rose-500" },
  { key: "coupang-p", label: "쿠팡 파트너스", emoji: "P", bg: "bg-rose-400" },
  { key: "naver", label: "스마트스토어", emoji: "N", bg: "bg-emerald-500" },
  { key: "blog", label: "블로그", emoji: "B", bg: "bg-orange-400" }
];

function ChannelGroup({ title, items }: { title: string; items: SourceItem[] }) {
  return (
    <div>
      <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-ink-mute">{title}</div>
      <div className="flex flex-col gap-2">
        {items.map((s) => (
          <button
            key={s.key}
            type="button"
            className="flex items-center gap-2 rounded-btn border border-line bg-white px-2.5 py-2 text-left text-[12.5px] transition hover:border-violet-300 hover:bg-violet-50"
          >
            <span
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-md text-[10px] font-bold text-white ${s.bg}`}
            >
              {s.emoji}
            </span>
            <span className="truncate font-medium text-ink">{s.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function SourceList() {
  return (
    <aside className="flex flex-col gap-4">
      <ChannelGroup title="영상 찾기" items={VIDEO_SOURCES} />
      <ChannelGroup title="소싱 채널" items={COMMERCE_SOURCES} />
    </aside>
  );
}
