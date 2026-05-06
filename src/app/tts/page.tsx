"use client";

import { useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Play, Pause, RefreshCw, Sparkles, Volume2 } from "lucide-react";

const VOICES = [
  { id: "calm-m", name: "차분한 남성", tone: "안정적·신뢰감", color: "#BFD7EC" },
  { id: "bright-f", name: "밝은 여성", tone: "가볍고 친근", color: "#F2BFC9" },
  { id: "trend-f", name: "트렌디 여성", tone: "빠르고 경쾌", color: "#E8B866" },
  { id: "narr-m", name: "내레이터 남성", tone: "다큐형", color: "#9BD4BD" }
];

const EMOTIONS = ["중립", "밝게", "강조", "속삭임", "놀람"];

export default function TTSPage() {
  const [voice, setVoice] = useState(VOICES[0].id);
  const [emotion, setEmotion] = useState("중립");
  const [speed, setSpeed] = useState(1);
  const [text, setText] = useState(
    "이 선풍기, 출근길에 들고 다닐 수 있을 만큼 가벼워요. 무게 단 480g."
  );
  const [playing, setPlaying] = useState(false);

  return (
    <div className="mx-auto w-full max-w-[1180px] px-8 py-10">
      <PageHeader
        title="수퍼톤 TTS"
        subtitle="스크립트 문장 단위로 보이스·감정·속도를 조절하고 미리듣기합니다"
        right={
          <>
            <Button variant="outline">
              <RefreshCw className="h-4 w-4" /> 전체 재생성
            </Button>
            <Button variant="dark">
              <Sparkles className="h-4 w-4" /> 타임라인으로
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="space-y-5">
          <div className="rounded-card border border-line bg-bg-card p-5 shadow-card">
            <h3 className="mb-3 text-[13px] font-semibold text-ink-soft">보이스</h3>
            <div className="space-y-2">
              {VOICES.map((v) => (
                <button
                  key={v.id}
                  onClick={() => setVoice(v.id)}
                  className={`flex w-full items-center gap-3 rounded-btn border p-3 text-left transition ${
                    voice === v.id
                      ? "border-brand bg-brand-soft"
                      : "border-line bg-bg-soft hover:border-ink/20"
                  }`}
                >
                  <span className="h-9 w-9 shrink-0 rounded-full" style={{ background: v.color }} />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold">{v.name}</div>
                    <div className="text-[11px] text-ink-mute">{v.tone}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-card border border-line bg-bg-card p-5 shadow-card">
            <h3 className="mb-3 text-[13px] font-semibold text-ink-soft">감정</h3>
            <div className="flex flex-wrap gap-1.5">
              {EMOTIONS.map((e) => (
                <button
                  key={e}
                  onClick={() => setEmotion(e)}
                  className={`rounded-full border px-3 py-1.5 text-[12px] font-medium ${
                    emotion === e
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-bg-soft text-ink-soft"
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>

            <h3 className="mb-2 mt-5 text-[13px] font-semibold text-ink-soft">
              속도 <span className="ml-1 text-ink-mute">×{speed.toFixed(2)}</span>
            </h3>
            <input
              type="range"
              min={0.75}
              max={1.5}
              step={0.05}
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-full accent-[#D97757]"
            />
          </div>
        </aside>

        <div className="space-y-4">
          <div className="rounded-card border border-line bg-bg-card p-5 shadow-card">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-ink-mute">
              대본
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              className="mt-2 w-full resize-none bg-transparent text-[15px] leading-relaxed focus:outline-none"
            />
            <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
              <div className="text-[11px] text-ink-mute">{text.length}자 · 예상 재생 {Math.max(1, Math.round(text.length / 7))}s</div>
              <Button variant="primary" onClick={() => setPlaying((v) => !v)}>
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {playing ? "일시정지" : "미리듣기"}
              </Button>
            </div>
          </div>

          <div className="rounded-card border border-line bg-bg-card p-5 shadow-card">
            <div className="mb-3 flex items-center gap-2 text-[13px] font-semibold text-ink-soft">
              <Volume2 className="h-4 w-4 text-brand" /> 파형
            </div>
            <div className="flex h-24 items-end gap-[2px]">
              {Array.from({ length: 96 }).map((_, i) => {
                const h = 20 + ((Math.sin(i * 0.4) + 1) * 30 + ((i * 37) % 23));
                return (
                  <div
                    key={i}
                    className="flex-1 rounded-sm"
                    style={{
                      height: `${Math.min(100, h)}%`,
                      background: i < 24 ? "#D97757" : "#E9E4DC"
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
