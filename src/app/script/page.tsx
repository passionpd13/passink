"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Chip";
import { PlatformBadge } from "@/components/ui/PlatformBadge";
import { Sparkles, Mic, ChevronRight } from "lucide-react";
import { formatCount, formatDuration, parseTags } from "@/lib/format";

type Block = {
  id: string;
  label: string;
  seconds: string;
  color: string;
  value: string;
  hint: string;
};

const DEFAULT_BLOCKS: Block[] = [
  { id: "hook", label: "훅", seconds: "0–3s", color: "#D97757", value: "", hint: "숫자/질문/충격 중 하나로 3초 안에 시선 잡기" },
  { id: "problem", label: "문제·공감", seconds: "3–15s", color: "#E8B866", value: "", hint: "시청자가 겪는 상황을 묘사" },
  { id: "solution", label: "해결·제품", seconds: "15–35s", color: "#9BD4BD", value: "", hint: "제품 등장 + 핵심 특징 1~2개" },
  { id: "proof", label: "근거·데모", seconds: "35–50s", color: "#BFD7EC", value: "", hint: "실사용/비교/수치로 신뢰" },
  { id: "cta", label: "CTA", seconds: "50–60s", color: "#C7BFE0", value: "", hint: "\"프로필 링크로\" + 쿠팡 파트너스 고지" }
];

type RefItem = {
  id: string;
  platform: string;
  thumbnailColor: string;
  duration: number;
  views: number;
  aiTags: string;
  channel?: { handle: string; followers: number } | null;
};

export default function ScriptPage() {
  const [blocks, setBlocks] = useState<Block[]>(DEFAULT_BLOCKS);
  const [title, setTitle] = useState("무선 선풍기 · 여름 출근길 편");
  const [selected, setSelected] = useState<RefItem[]>([]);

  useEffect(() => {
    fetch("/api/references")
      .then((r) => r.json())
      .then((j) => setSelected((j.references ?? []).filter((r: any) => r.isSelected)));
  }, []);

  function update(id: string, value: string) {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, value } : b)));
  }

  return (
    <div className="mx-auto w-full max-w-[1260px] px-8 py-10">
      <PageHeader
        title="스크립트"
        subtitle="훅→문제→해결→근거→CTA 구조로 60초 릴스를 설계합니다"
        right={
          <>
            <Button variant="outline">
              <Sparkles className="h-4 w-4 text-brand" /> AI 훅 제안
            </Button>
            <Button variant="dark">
              <Mic className="h-4 w-4" /> TTS로 보내기
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="mb-4 rounded-card border border-line bg-bg-card p-5 shadow-card">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-ink-mute">
              스크립트 제목
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full bg-transparent text-[18px] font-semibold focus:outline-none"
            />
          </div>

          <div className="space-y-4">
            {blocks.map((b) => (
              <div
                key={b.id}
                className="overflow-hidden rounded-card border border-line bg-bg-card shadow-card"
              >
                <div className="flex items-center gap-3 border-b border-line px-5 py-3">
                  <span
                    className="h-6 w-1 rounded-full"
                    style={{ background: b.color }}
                  />
                  <span className="text-[14px] font-semibold">{b.label}</span>
                  <span className="text-[11px] text-ink-mute">{b.seconds}</span>
                  <span className="ml-auto text-[11px] text-ink-mute">{b.hint}</span>
                </div>
                <textarea
                  value={b.value}
                  onChange={(e) => update(b.id, e.target.value)}
                  rows={b.id === "hook" ? 2 : 3}
                  placeholder={`${b.label} 내용을 작성하거나, 우측 레퍼런스를 드래그하세요`}
                  className="w-full resize-none bg-transparent px-5 py-4 text-[14px] leading-relaxed focus:outline-none"
                />
              </div>
            ))}
          </div>
        </div>

        <aside className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[13px] font-semibold text-ink-soft">
              참고 레퍼런스 ({selected.length})
            </h3>
            <a href="/references" className="flex items-center gap-1 text-[11px] text-ink-mute hover:text-ink">
              추가 <ChevronRight className="h-3 w-3" />
            </a>
          </div>

          {selected.length === 0 ? (
            <div className="rounded-card border border-dashed border-line bg-bg-card px-5 py-10 text-center">
              <p className="text-[13px] font-semibold">선택된 레퍼런스가 없어요</p>
              <p className="mt-1 text-[12px] text-ink-mute">
                레퍼런스 페이지에서 체크박스로 선택해 보세요.
              </p>
            </div>
          ) : (
            selected.map((r) => (
              <div
                key={r.id}
                draggable
                className="flex cursor-grab gap-3 rounded-card border border-line bg-bg-card p-3 shadow-card hover:shadow-pop"
              >
                <div
                  className="h-16 w-12 shrink-0 rounded-btn"
                  style={{ background: r.thumbnailColor }}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <PlatformBadge platform={r.platform} className="scale-90" />
                    <span className="truncate text-[12px] font-semibold">
                      @{r.channel?.handle}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-ink-mute">
                    {formatCount(r.views)} · {formatDuration(r.duration)}
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {parseTags(r.aiTags).slice(0, 2).map((t) => (
                      <Tag key={t}>{t}</Tag>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </aside>
      </div>
    </div>
  );
}
