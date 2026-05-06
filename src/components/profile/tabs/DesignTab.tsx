"use client";

import { useTransition } from "react";
import { Check, Lock, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import { useProfileStore } from "@/lib/store/profile-store";
import { applyThemePreset } from "@/app/app/profile-link/actions";
import { THEME_PRESETS, type ThemePreset } from "@/lib/profile-themes";

export function DesignTab() {
  const draft = useProfileStore((s) => s.draft);
  const setThemePreset = useProfileStore((s) => s.setThemePreset);
  const [, startTransition] = useTransition();

  if (!draft) return null;

  const onPick = (t: ThemePreset) => {
    if (t.locked) return;
    setThemePreset({
      themeKey: t.key,
      bgColor: t.bgColor,
      buttonStyle: t.buttonStyle,
      isDark: t.isDark
    });
    startTransition(() => {
      void applyThemePreset(t.key);
    });
  };

  return (
    <div className="space-y-6">
      <section className="rounded-card border border-line bg-white p-6 shadow-card">
        <div className="mb-4 text-[14px] font-bold text-ink">미리보기 테마</div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {THEME_PRESETS.map((t) => {
            const active = draft.themeKey === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => onPick(t)}
                disabled={t.locked}
                className={cn(
                  "group relative flex flex-col items-stretch gap-2 rounded-card border p-2 text-left transition",
                  active
                    ? "border-brand ring-2 ring-brand/40"
                    : "border-line hover:border-ink-mute",
                  t.locked && "cursor-not-allowed"
                )}
              >
                <ThemePreview preset={t} locked={t.locked} active={active} />
                <div className="px-1 pb-0.5 pt-1 text-center text-[12.5px] font-semibold text-ink">
                  {t.label}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function ThemePreview({
  preset,
  locked,
  active
}: {
  preset: ThemePreset;
  locked: boolean;
  active: boolean;
}) {
  const isGradient = preset.swatch.bg.startsWith("linear-gradient");
  return (
    <div
      className="relative h-28 overflow-hidden rounded-md"
      style={{
        background: isGradient ? preset.swatch.bg : preset.swatch.bg
      }}
    >
      {locked && (
        <span className="absolute left-1 top-1 z-10 inline-flex items-center gap-1 rounded-pill bg-violet-500/95 px-1.5 py-0.5 text-[9px] font-bold text-white shadow-card">
          <Sparkles className="h-2.5 w-2.5" />
          STARTER
        </span>
      )}

      <div className="flex h-full flex-col items-center justify-center gap-1.5 px-3">
        <div
          className="h-6 w-6 rounded-full"
          style={{ background: preset.swatch.bar }}
        />
        <div className="h-1.5 w-12 rounded-full" style={{ background: preset.swatch.bar }} />
        <div className="h-1 w-8 rounded-full opacity-60" style={{ background: preset.swatch.bar }} />
      </div>

      {locked && (
        <div className="absolute inset-0 grid place-items-center bg-black/15 backdrop-blur-[1px]">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-white shadow-card">
            <Lock className="h-3.5 w-3.5 text-ink" />
          </span>
        </div>
      )}

      {active && !locked && (
        <span className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-brand text-white shadow-card">
          <Check className="h-3 w-3" />
        </span>
      )}
    </div>
  );
}
