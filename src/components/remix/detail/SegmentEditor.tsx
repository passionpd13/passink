"use client";

import { useState, useTransition } from "react";
import {
  ChevronDown,
  ChevronUp,
  Loader2,
  PlayCircle,
  Plus,
  Sparkles,
  Trash2,
  Volume2
} from "lucide-react";
import type { Segment } from "@/lib/pipeline/types";
import { cn } from "@/lib/cn";
import {
  addSegment,
  deleteSegment,
  moveSegment,
  runTranslation,
  synthesizeAll,
  synthesizeSegment,
  updateSegment
} from "@/app/app/remix/[id]/actions";

export function SegmentEditor({
  id,
  segments,
  hasVoice
}: {
  id: string;
  segments: Segment[];
  hasVoice: boolean;
}) {
  const [translating, startTranslate] = useTransition();
  const [synthAll, startSynthAll] = useTransition();
  const [topError, setTopError] = useState<string | null>(null);

  const onTranslate = () => {
    setTopError(null);
    startTranslate(async () => {
      const res = await runTranslation(id);
      if (!res.ok) setTopError(formatError(res.error));
    });
  };

  const onSynthesizeAll = () => {
    setTopError(null);
    startSynthAll(async () => {
      const res = await synthesizeAll(id);
      if (!res.ok && "error" in res && res.error) setTopError(formatError(res.error));
    });
  };

  return (
    <section className="rounded-card border border-line bg-white p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-[14px] font-bold text-ink">세그먼트 ({segments.length})</h3>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onTranslate}
            disabled={translating || segments.length === 0}
            className="inline-flex items-center gap-1.5 rounded-btn border border-violet-200 bg-violet-50 px-3 py-1.5 text-[12.5px] font-semibold text-violet-700 transition hover:bg-violet-100 disabled:opacity-60"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {translating ? "번역 중..." : "전체 번역 (Gemini)"}
          </button>
          <button
            type="button"
            onClick={onSynthesizeAll}
            disabled={synthAll || !hasVoice || segments.length === 0}
            title={!hasVoice ? "성우를 먼저 선택해 주세요" : ""}
            className="inline-flex items-center gap-1.5 rounded-btn bg-ink px-3 py-1.5 text-[12.5px] font-semibold text-white transition hover:bg-ink/90 disabled:opacity-50"
          >
            <Volume2 className="h-3.5 w-3.5" />
            {synthAll ? "더빙 중..." : "전체 더빙 (Supertone)"}
          </button>
        </div>
      </div>

      {topError && (
        <p className="mt-3 rounded-btn bg-danger-soft px-3 py-2 text-[12px] text-danger">
          {topError}
        </p>
      )}

      {segments.length === 0 ? (
        <EmptyState id={id} />
      ) : (
        <ul className="mt-4 space-y-2">
          {segments.map((seg, i) => (
            <SegmentRow
              key={seg.id}
              projectId={id}
              segment={seg}
              first={i === 0}
              last={i === segments.length - 1}
              hasVoice={hasVoice}
            />
          ))}
        </ul>
      )}

      <AddSegmentRow id={id} />
    </section>
  );
}

function EmptyState({ id }: { id: string }) {
  return (
    <div className="mt-6 rounded-card border border-dashed border-line py-10 text-center text-[12.5px] text-ink-mute">
      위 소스 패널에서 원본 대본을 붙여넣고 <strong className="text-ink">AI 세그먼트화</strong>를 누르거나, 아래에서 직접 추가하세요.
    </div>
  );
}

function AddSegmentRow({ id }: { id: string }) {
  const [text, setText] = useState("");
  const [, startTransition] = useTransition();
  const submit = () => {
    if (!text.trim()) return;
    startTransition(async () => {
      await addSegment(id, { original: text });
      setText("");
    });
  };
  return (
    <div className="mt-3 flex items-center gap-2">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        placeholder="원문 한 줄 추가..."
        className="flex-1 rounded-btn border border-line bg-bg-subtle px-3 py-2 text-[12.5px] outline-none focus:border-violet-300 focus:bg-white"
      />
      <button
        type="button"
        onClick={submit}
        className="grid h-9 w-9 place-items-center rounded-btn bg-ink text-white"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

function SegmentRow({
  projectId,
  segment,
  first,
  last,
  hasVoice
}: {
  projectId: string;
  segment: Segment;
  first: boolean;
  last: boolean;
  hasVoice: boolean;
}) {
  const [original, setOriginal] = useState(segment.original);
  const [korean, setKorean] = useState(segment.korean);
  const [, startTransition] = useTransition();
  const [synth, startSynth] = useTransition();

  const persistEdit = () => {
    if (original === segment.original && korean === segment.korean) return;
    startTransition(() => {
      void updateSegment(projectId, segment.id, { original, korean });
    });
  };

  const move = (dir: "up" | "down") => {
    startTransition(() => void moveSegment(projectId, segment.id, dir));
  };
  const remove = () => {
    if (!confirm("이 세그먼트를 삭제할까요?")) return;
    startTransition(() => void deleteSegment(projectId, segment.id));
  };
  const onSynth = () => {
    startSynth(() => void synthesizeSegment(projectId, segment.id));
  };

  return (
    <li className="rounded-card border border-line bg-bg-subtle/40 p-3">
      <div className="flex items-start gap-3">
        <div className="flex flex-col gap-0.5">
          <button
            type="button"
            disabled={first}
            onClick={() => move("up")}
            className="grid h-5 w-5 place-items-center rounded text-ink-mute hover:bg-bg-subtle disabled:opacity-30"
          >
            <ChevronUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={last}
            onClick={() => move("down")}
            className="grid h-5 w-5 place-items-center rounded text-ink-mute hover:bg-bg-subtle disabled:opacity-30"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid min-w-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
          <textarea
            rows={2}
            value={original}
            onChange={(e) => setOriginal(e.target.value)}
            onBlur={persistEdit}
            placeholder="원문"
            className="resize-none rounded-btn border border-line bg-white px-2.5 py-2 text-[12.5px] outline-none focus:border-violet-300 focus:ring-2 focus:ring-violet-200"
          />
          <textarea
            rows={2}
            value={korean}
            onChange={(e) => setKorean(e.target.value)}
            onBlur={persistEdit}
            placeholder="한국어 번역 (Gemini)"
            className="resize-none rounded-btn border border-line bg-white px-2.5 py-2 text-[12.5px] outline-none focus:border-violet-300 focus:ring-2 focus:ring-violet-200"
          />
        </div>

        <div className="flex w-[180px] shrink-0 flex-col items-end gap-1">
          <div className="text-[10.5px] text-ink-mute">
            {fmtTime(segment.start)} – {fmtTime(segment.end)}
          </div>
          <SegmentAudio segment={segment} synth={synth} onSynth={onSynth} hasVoice={hasVoice} />
          <button
            type="button"
            onClick={remove}
            aria-label="삭제"
            className="grid h-6 w-6 place-items-center rounded-full text-ink-mute hover:bg-danger-soft hover:text-danger"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      {segment.error && (
        <p className="mt-2 text-[11.5px] text-danger">{formatError(segment.error)}</p>
      )}
    </li>
  );
}

function SegmentAudio({
  segment,
  synth,
  onSynth,
  hasVoice
}: {
  segment: Segment;
  synth: boolean;
  onSynth: () => void;
  hasVoice: boolean;
}) {
  if (segment.audioStatus === "running" || synth) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-violet-600">
        <Loader2 className="h-3 w-3 animate-spin" />
        합성 중...
      </span>
    );
  }
  if (segment.audioStatus === "done" && segment.audioUrl) {
    return (
      <audio src={segment.audioUrl} controls className="h-7 w-[170px]" />
    );
  }
  return (
    <button
      type="button"
      onClick={onSynth}
      disabled={!hasVoice || !segment.korean.trim()}
      title={
        !hasVoice
          ? "성우를 먼저 선택해 주세요"
          : !segment.korean.trim()
            ? "한국어 번역이 비어 있습니다"
            : ""
      }
      className={cn(
        "inline-flex items-center gap-1 rounded-btn px-2.5 py-1 text-[11px] font-semibold transition",
        segment.audioStatus === "failed"
          ? "bg-danger-soft text-danger hover:bg-danger hover:text-white"
          : "bg-ink text-white hover:bg-ink/90"
      )}
    >
      <PlayCircle className="h-3 w-3" />
      {segment.audioStatus === "failed" ? "다시 시도" : "이 세그먼트 더빙"}
    </button>
  );
}

function fmtTime(s: number) {
  const m = Math.floor(s / 60);
  const ss = (s - m * 60).toFixed(1);
  return `${String(m).padStart(2, "0")}:${ss.padStart(4, "0")}`;
}

function formatError(msg: string) {
  if (msg === "GEMINI_NOT_CONFIGURED")
    return "Gemini API 키가 설정되지 않았습니다. .env에 GEMINI_API_KEY를 추가하면 자동 번역이 동작합니다.";
  if (msg === "SUPERTONE_NOT_CONFIGURED")
    return "Supertone API 키가 설정되지 않았습니다. .env에 SUPERTONE_API_KEY를 추가하면 더빙이 동작합니다.";
  if (msg.startsWith("GEMINI_HTTP_")) return `Gemini 호출 실패: ${msg}`;
  if (msg.startsWith("SUPERTONE_HTTP_")) return `Supertone 호출 실패: ${msg}`;
  return msg;
}
