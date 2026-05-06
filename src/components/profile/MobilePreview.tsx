"use client";

import { Bell, Briefcase, ChevronRight, Link2 } from "lucide-react";
import { useProfileStore } from "@/lib/store/profile-store";
import { cn } from "@/lib/cn";

function buttonClass(style: string, isDark: boolean) {
  const base = "block w-full px-4 py-3 text-[13.5px] font-semibold transition";
  if (style === "pill")
    return cn(base, "rounded-pill", isDark ? "bg-white text-ink" : "bg-ink text-white");
  if (style === "outline")
    return cn(
      base,
      "rounded-btn border",
      isDark ? "border-white/30 text-white" : "border-ink/20 text-ink"
    );
  if (style === "shadow")
    return cn(
      base,
      "rounded-btn shadow-card",
      isDark ? "bg-white/10 text-white" : "bg-white text-ink"
    );
  return cn(base, "rounded-btn", isDark ? "bg-white text-ink" : "bg-ink text-white");
}

export function MobilePreview() {
  const draft = useProfileStore((s) => s.draft);
  if (!draft) return null;

  const initials = (draft.title || draft.handle).slice(0, 1).toLowerCase();
  const visibleLinks = draft.links.filter((l) => !l.isHidden);
  const isDark = draft.isDark;

  const ProposalButton = (
    <button
      type="button"
      className={cn(
        "flex w-full items-center justify-center gap-1.5 rounded-btn px-4 py-3 text-[13px] font-bold",
        isDark ? "bg-white text-ink" : "bg-ink text-white"
      )}
    >
      <Briefcase className="h-3.5 w-3.5" />
      비즈니스 제안하기
    </button>
  );

  return (
    <div className="sticky top-24">
      <div
        className={cn(
          "mx-auto flex h-[640px] w-[320px] flex-col overflow-hidden rounded-[28px] border-8 shadow-pop",
          isDark ? "border-zinc-900" : "border-zinc-100"
        )}
        style={{ background: draft.bgColor }}
      >
        <div className="mx-auto mt-2 h-1.5 w-12 rounded-full bg-zinc-300/70" />

        {draft.marqueeText && (
          <div
            className={cn(
              "mt-2 overflow-hidden whitespace-nowrap py-1.5 text-center text-[11.5px] font-medium",
              isDark ? "bg-white/10 text-white" : "bg-ink text-white"
            )}
          >
            {draft.marqueeText}
          </div>
        )}

        <div className="flex flex-1 flex-col items-center px-6 pt-6">
          <div className="absolute right-3 top-2">
            {draft.subscriptionEnabled && (
              <span
                className={cn(
                  "grid h-7 w-7 place-items-center rounded-full",
                  isDark ? "bg-white/10 text-white" : "bg-bg-subtle text-ink"
                )}
              >
                <Bell className="h-3.5 w-3.5" />
              </span>
            )}
          </div>

          <div
            className={cn(
              "grid h-20 w-20 place-items-center overflow-hidden rounded-full text-[28px] font-bold",
              isDark ? "bg-white/10 text-white" : "bg-bg-subtle text-ink"
            )}
          >
            {draft.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={draft.avatarUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          {draft.title && (
            <div
              className={cn(
                "mt-3 text-center text-[16px] font-bold",
                isDark ? "text-white" : "text-ink"
              )}
            >
              {draft.title}
            </div>
          )}
          <div
            className={cn(
              "text-[14px] font-bold",
              draft.title ? "mt-0" : "mt-4",
              isDark ? "text-white/80" : "text-ink-soft"
            )}
          >
            @{draft.handle}
          </div>

          {draft.bio && (
            <p
              className={cn(
                "mt-1 text-center text-[12.5px]",
                isDark ? "text-white/70" : "text-ink-soft"
              )}
            >
              {draft.bio}
            </p>
          )}

          {draft.proposalEnabled && draft.proposalPosition === "top" && (
            <div className="mt-4 w-full">{ProposalButton}</div>
          )}

          <div className="mt-5 flex w-full flex-col gap-2.5 pb-4">
            {visibleLinks.length === 0 && (
              <div
                className={cn(
                  "rounded-btn border border-dashed py-6 text-center text-[12px]",
                  isDark ? "border-white/20 text-white/40" : "border-line text-ink-mute"
                )}
              >
                여기에 링크가 표시돼요
              </div>
            )}
            {visibleLinks.map((l) => (
              <div key={l.id} className={buttonClass(draft.buttonStyle, isDark)}>
                <span className="block truncate text-center">{l.label}</span>
              </div>
            ))}
          </div>

          {draft.proposalEnabled && draft.proposalPosition === "bottom" && (
            <div className="w-full pb-2">{ProposalButton}</div>
          )}
        </div>

        <div
          className={cn(
            "mx-3 mb-3 flex items-center justify-between rounded-btn px-3 py-2.5 text-[12px]",
            isDark ? "bg-white/10 text-white/80" : "bg-bg-subtle text-ink-soft"
          )}
        >
          <span className="flex items-center gap-1.5 font-semibold">
            <Link2 className="h-3.5 w-3.5 -rotate-45 text-brand" />
            passink
          </span>
          <span className="flex items-center gap-1">
            내 프로필 만들기
            <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </div>
  );
}
