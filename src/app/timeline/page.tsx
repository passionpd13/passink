"use client";

import { useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Play, Pause, Download, Scissors, Music, Type, Image as ImageIcon, Film } from "lucide-react";

type Clip = { start: number; end: number; label: string; color: string };

const VIDEO_TRACK: Clip[] = [
  { start: 0, end: 3, label: "훅 · @hongkong_life", color: "#F4C7B8" },
  { start: 3, end: 15, label: "문제 · @gadget_review", color: "#D9CFC0" },
  { start: 15, end: 35, label: "제품 · @cooling_master", color: "#9BD4BD" },
  { start: 35, end: 50, label: "근거 · @summer_must", color: "#F2BFC9" },
  { start: 50, end: 60, label: "CTA", color: "#C7BFE0" }
];

const TTS_TRACK: Clip[] = [
  { start: 0, end: 3, label: "이 선풍기, 하나로 끝냈어요", color: "#D97757" },
  { start: 3, end: 15, label: "더위 참고 다녔던 이유", color: "#D97757" },
  { start: 15, end: 35, label: "480g · 5단 풍량 · 10시간", color: "#D97757" },
  { start: 35, end: 50, label: "실측 비교 데모", color: "#D97757" },
  { start: 50, end: 60, label: "프로필 링크 확인", color: "#D97757" }
];

const CAPTION_TRACK: Clip[] = VIDEO_TRACK.map((c) => ({ ...c, color: "#1F1D1A" }));

function Track({ label, clips, icon: Icon, height = 44 }: { label: string; clips: Clip[]; icon: React.ComponentType<{ className?: string }>; height?: number }) {
  return (
    <div className="flex items-stretch gap-3">
      <div className="flex w-28 shrink-0 items-center gap-2 rounded-btn bg-bg-soft px-3">
        <Icon className="h-3.5 w-3.5 text-ink-mute" />
        <span className="text-[12px] font-medium text-ink-soft">{label}</span>
      </div>
      <div className="relative flex-1 rounded-btn border border-line bg-bg-soft" style={{ height }}>
        {clips.map((c, i) => (
          <div
            key={i}
            className="absolute top-1 bottom-1 flex items-center overflow-hidden rounded-md px-2 text-[11px] font-medium text-white"
            style={{
              left: `${(c.start / 60) * 100}%`,
              width: `${((c.end - c.start) / 60) * 100}%`,
              background: c.color
            }}
          >
            <span className="truncate">{c.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TimelinePage() {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="mx-auto w-full max-w-[1260px] px-8 py-10">
      <PageHeader
        title="타임라인"
        subtitle="레퍼런스 컷 · TTS · 자막 · BGM을 9:16 세이프존에 맞춰 배치합니다"
        right={
          <>
            <Button variant="outline">
              <Scissors className="h-4 w-4" /> 자동 컷
            </Button>
            <Button variant="dark">
              <Download className="h-4 w-4" /> Export (1080×1920)
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <div className="rounded-card border border-line bg-bg-card p-5 shadow-card">
            <div className="flex items-center gap-3">
              <Button variant="primary" size="sm" onClick={() => setPlaying((v) => !v)}>
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </Button>
              <div className="text-[12px] font-mono text-ink-mute">00:00 / 01:00</div>
              <div className="ml-auto flex items-center gap-1 text-[11px] text-ink-mute">
                <span className="h-2 w-2 rounded-full bg-brand" /> 9:16 · 30fps · H.264
              </div>
            </div>

            <div className="mt-4">
              <div className="relative mb-2 flex">
                {Array.from({ length: 7 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex-1 text-[10px] text-ink-mute"
                    style={{ marginLeft: i === 0 ? 112 : 0 }}
                  >
                    {i * 10}s
                  </div>
                ))}
              </div>
              <div className="space-y-2.5">
                <Track label="영상" clips={VIDEO_TRACK} icon={Film} height={52} />
                <Track label="TTS" clips={TTS_TRACK} icon={Music} height={36} />
                <Track label="자막" clips={CAPTION_TRACK} icon={Type} height={36} />
                <Track label="오버레이" clips={[{ start: 20, end: 40, label: "쿠팡 가격 오버레이", color: "#E8B866" }]} icon={ImageIcon} height={36} />
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-card border border-line bg-bg-card p-5 shadow-card">
            <h3 className="mb-3 text-[13px] font-semibold text-ink-soft">9:16 미리보기</h3>
            <div className="relative mx-auto aspect-[9/16] w-full overflow-hidden rounded-btn bg-ink">
              <div className="absolute inset-0 grid place-items-center text-white/60 text-[12px]">
                미리보기 영역
              </div>
              <div className="pointer-events-none absolute inset-x-6 top-6 h-[6%] rounded-full border border-dashed border-white/30" />
              <div className="pointer-events-none absolute inset-x-6 bottom-6 h-[6%] rounded-full border border-dashed border-white/30" />
            </div>
            <div className="mt-3 text-[11px] text-ink-mute">점선은 인스타 UI 가림 영역</div>
          </div>

          <div className="rounded-card border border-line bg-bg-card p-5 shadow-card">
            <h3 className="mb-3 text-[13px] font-semibold text-ink-soft">자막 스타일</h3>
            <div className="grid grid-cols-3 gap-2">
              {["틱톡 센터", "인스타 바텀", "훅 큰글씨"].map((s, i) => (
                <button
                  key={s}
                  className={`rounded-btn border px-2 py-3 text-center text-[11px] font-medium ${i === 1 ? "border-ink bg-ink text-white" : "border-line bg-bg-soft text-ink-soft"}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
