"use client";

import { Star, Check } from "lucide-react";
import { PlatformBadge } from "@/components/ui/PlatformBadge";
import { ThumbArt } from "@/components/ui/ThumbArt";
import { Tag } from "@/components/ui/Chip";
import { formatCount, formatDuration, timeAgo, parseTags } from "@/lib/format";
import { cn } from "@/lib/cn";

export type ReferenceCardData = {
  id: string;
  platform: string;
  thumbnailColor: string;
  thumbnailIcon: string;
  duration: number;
  views: number;
  savedAt: string | Date;
  isSelected: boolean;
  isFavorite: boolean;
  aiTags: string;
  channel?: { handle: string; followers: number } | null;
};

export function ReferenceCard({
  ref: r,
  onToggleSelect,
  onToggleFavorite
}: {
  ref: ReferenceCardData;
  onToggleSelect?: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
}) {
  const tags = parseTags(r.aiTags);

  return (
    <article className="group overflow-hidden rounded-card border border-line bg-bg-card shadow-card transition hover:-translate-y-0.5 hover:shadow-pop">
      <div className="relative">
        <ThumbArt color={r.thumbnailColor} icon={r.thumbnailIcon} />
        <div className="absolute left-3 top-3">
          <PlatformBadge platform={r.platform} />
        </div>
        <button
          type="button"
          onClick={() => onToggleSelect?.(r.id)}
          className={cn(
            "absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full border-2 transition",
            r.isSelected
              ? "border-brand bg-brand text-white"
              : "border-ink/15 bg-white/85 text-ink-mute hover:border-ink/35"
          )}
          aria-label="스크립트 후보 선택"
        >
          <Check className="h-3.5 w-3.5" strokeWidth={3} />
        </button>
        <div className="absolute bottom-3 right-3 rounded-md bg-ink/90 px-2 py-0.5 text-[11px] font-semibold text-white">
          {formatDuration(r.duration)}
        </div>
      </div>

      <div className="px-4 pb-4 pt-3">
        <div className="flex items-center justify-between gap-2">
          <div className="truncate text-[14px] font-semibold">
            @{r.channel?.handle ?? "unknown"}
          </div>
          <button
            onClick={() => onToggleFavorite?.(r.id)}
            className="shrink-0 text-ink-mute transition hover:text-brand"
            aria-label="즐겨찾기"
          >
            <Star
              className={cn(
                "h-4 w-4",
                r.isFavorite ? "fill-brand text-brand" : ""
              )}
            />
          </button>
        </div>
        <div className="mt-0.5 text-[12px] text-ink-mute">
          {formatCount(r.channel?.followers ?? 0)} · {timeAgo(r.savedAt)}
        </div>
        {tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tags.slice(0, 3).map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
