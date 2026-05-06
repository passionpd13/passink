import Link from "next/link";
import { Bell, ExternalLink, LineChart, Link2 } from "lucide-react";

export function ProfileLinkHeader({
  handle,
  todayViews = 0,
  yesterdayViews = 0,
  subscribers = 0
}: {
  handle: string;
  todayViews?: number;
  yesterdayViews?: number;
  subscribers?: number;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <h1 className="text-[24px] font-bold tracking-tight text-ink">프로필 링크</h1>
        <Link
          href={`/u/${handle}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-pill bg-bg-subtle px-3 py-1.5 text-[12.5px] font-medium text-ink transition hover:bg-line"
        >
          <Link2 className="h-3.5 w-3.5 -rotate-45 text-brand" />
          {handle}
          <ExternalLink className="h-3 w-3 text-ink-mute" />
        </Link>
      </div>

      <div className="flex items-center gap-5 text-[13px]">
        <span className="inline-flex items-center gap-1.5 text-ink-soft">
          <LineChart className="h-4 w-4 text-ink-mute" />
          오늘 <span className="font-bold text-ink">{todayViews}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-ink-soft">
          어제 <span className="font-bold text-ink">{yesterdayViews}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-ink-soft">
          <Bell className="h-4 w-4 text-ink-mute" />
          알림신청 <span className="font-bold text-ink">{subscribers}</span>
        </span>
      </div>
    </div>
  );
}
