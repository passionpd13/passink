"use client";

import { useTransition } from "react";
import { Check, Crown, Mic2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { VOICES } from "@/lib/voices";
import { setVoice } from "@/app/app/remix/[id]/actions";

export function VoicePicker({
  id,
  selectedVoiceId
}: {
  id: string;
  selectedVoiceId: string | null;
}) {
  const [, startTransition] = useTransition();

  const pick = (voiceId: string) => {
    startTransition(() => {
      void setVoice(id, selectedVoiceId === voiceId ? null : voiceId);
    });
  };

  return (
    <section className="rounded-card border border-line bg-white p-5 shadow-card">
      <h3 className="flex items-center gap-2 text-[14px] font-bold text-ink">
        <Mic2 className="h-4 w-4 text-violet-500" />
        AI 성우 선택
        <span className="ml-1 rounded-pill bg-bg-subtle px-2 py-0.5 text-[10px] font-medium text-ink-mute">
          Supertone
        </span>
      </h3>
      <p className="mt-1 text-[12px] text-ink-mute">
        선택한 성우의 한국어 음성으로 모든 세그먼트가 합성됩니다.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {VOICES.map((v) => {
          const active = v.id === selectedVoiceId;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => pick(v.id)}
              className={cn(
                "relative rounded-card border p-3 text-left transition",
                active
                  ? "border-violet-500 bg-violet-50 ring-2 ring-violet-200"
                  : "border-line bg-white hover:border-violet-300 hover:bg-violet-50/30"
              )}
            >
              {active && (
                <span className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-violet-600 text-white shadow-card">
                  <Check className="h-3 w-3" />
                </span>
              )}
              <span className={cn("grid h-8 w-8 place-items-center rounded-full", v.bg)}>
                {v.emoji}
              </span>
              <div className="mt-2 flex items-center gap-1.5">
                <span className="text-[13px] font-bold text-ink">{v.name}</span>
                <span className="rounded-pill bg-bg-subtle px-1.5 py-0.5 text-[10px] text-ink-soft">
                  {v.gender}
                </span>
                {v.premium && (
                  <Crown className="h-3 w-3 text-amber-500" aria-label="프리미엄" />
                )}
              </div>
              <div className="mt-0.5 text-[11.5px] text-ink-mute">{v.style}</div>
              <div className="mt-1 text-[10px] text-ink-mute">{v.use}</div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
