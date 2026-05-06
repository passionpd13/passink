"use client";

import { Check, FileText, Mic2, PlayCircle, Send, Sparkles } from "lucide-react";
import type { Pipeline, StageState } from "@/lib/pipeline/types";
import { cn } from "@/lib/cn";

type StageKey = keyof Pipeline;

const STAGES: { key: StageKey; label: string; icon: React.ReactNode }[] = [
  { key: "prepare", label: "대본 준비", icon: <FileText className="h-3.5 w-3.5" /> },
  { key: "translate", label: "AI 번역", icon: <Sparkles className="h-3.5 w-3.5" /> },
  { key: "voice", label: "성우 선택", icon: <Mic2 className="h-3.5 w-3.5" /> },
  { key: "synthesize", label: "AI 더빙", icon: <PlayCircle className="h-3.5 w-3.5" /> },
  { key: "export", label: "내보내기", icon: <Send className="h-3.5 w-3.5" /> }
];

function stateClass(s?: StageState) {
  const status = s?.status ?? "idle";
  if (status === "done") return "border-emerald-300 bg-emerald-50 text-emerald-700";
  if (status === "running") return "border-violet-300 bg-violet-50 text-violet-700 animate-pulse";
  if (status === "failed") return "border-rose-300 bg-rose-50 text-rose-700";
  return "border-line bg-white text-ink-soft";
}

export function PipelineStepper({ pipeline }: { pipeline: Pipeline }) {
  return (
    <ol className="flex flex-wrap items-center gap-2 rounded-card border border-line bg-white p-3 shadow-card">
      {STAGES.map((s, i) => {
        const state = pipeline[s.key];
        const status = state?.status ?? "idle";
        return (
          <li key={s.key} className="flex items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-1 text-[11.5px] font-semibold transition",
                stateClass(state)
              )}
              title={state?.error}
            >
              <span
                className={cn(
                  "grid h-4 w-4 place-items-center rounded-full text-[10px] font-bold",
                  status === "done"
                    ? "bg-emerald-500 text-white"
                    : status === "running"
                      ? "bg-violet-500 text-white"
                      : status === "failed"
                        ? "bg-rose-500 text-white"
                        : "bg-bg-subtle text-ink-mute"
                )}
              >
                {status === "done" ? <Check className="h-2.5 w-2.5" /> : i + 1}
              </span>
              {s.icon}
              {s.label}
            </span>
            {i < STAGES.length - 1 && <span className="text-ink-mute">›</span>}
          </li>
        );
      })}
    </ol>
  );
}
