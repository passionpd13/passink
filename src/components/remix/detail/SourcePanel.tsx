"use client";

import { useRef, useState, useTransition } from "react";
import { FileVideo, Sparkles, Upload } from "lucide-react";
import { importRawScript, setSourceFile } from "@/app/app/remix/[id]/actions";

export function SourcePanel({
  id,
  sourceUrl,
  sourceFileUrl
}: {
  id: string;
  sourceUrl: string | null;
  sourceFileUrl: string | null;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [raw, setRaw] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [importing, startImport] = useTransition();

  const onFile = (file: File | null | undefined) => {
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      setError("영상은 8MB 이하만 업로드 가능합니다 (MVP 제한). 더 큰 파일은 곧 지원돼요.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      startTransition(() => {
        void setSourceFile(id, dataUrl);
      });
    };
    reader.readAsDataURL(file);
  };

  const importScript = () => {
    if (!raw.trim()) return;
    setError(null);
    startImport(async () => {
      const res = await importRawScript(id, raw);
      if (!res.ok) setError(res.error);
      else setRaw("");
    });
  };

  return (
    <section className="rounded-card border border-line bg-white p-5 shadow-card">
      <h3 className="flex items-center gap-2 text-[14px] font-bold text-ink">
        <FileVideo className="h-4 w-4 text-violet-500" />
        소스 영상 / 대본
      </h3>

      <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* video preview */}
        <div className="relative aspect-[9/16] overflow-hidden rounded-card border border-line bg-zinc-900">
          {sourceFileUrl ? (
            // eslint-disable-next-line jsx-a11y/media-has-caption
            <video src={sourceFileUrl} controls className="h-full w-full" />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-zinc-500">
              <FileVideo className="h-8 w-8" />
              <span className="text-[11.5px]">영상이 없습니다</span>
            </div>
          )}
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={pending}
            className="absolute bottom-2 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-btn bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-ink shadow-card hover:bg-white"
          >
            <Upload className="h-3 w-3" />
            {sourceFileUrl ? "교체" : "영상 업로드"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="video/*"
            hidden
            onChange={(e) => onFile(e.target.files?.[0])}
          />
          {sourceUrl && (
            <span className="absolute left-2 top-2 rounded-pill bg-violet-600 px-2 py-0.5 text-[10px] font-bold text-white">
              원본 URL 보유
            </span>
          )}
        </div>

        {/* paste box */}
        <div className="flex flex-col">
          <label className="text-[12.5px] font-medium text-ink-soft">
            원본 대본 붙여넣기
          </label>
          <textarea
            rows={6}
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder={"중국어/영어 원본 대본을 줄바꿈으로 구분해 붙여넣어 주세요.\n또는 한 단락 그대로 붙여넣으면 AI가 자동으로 세그먼트를 나눕니다.\n\n예) 这个设计太聪明了！\n只要9块9，包邮到家"}
            className="mt-1.5 flex-1 resize-none rounded-btn border border-line bg-bg-subtle px-3 py-2.5 text-[13px] outline-none transition focus:border-violet-300 focus:bg-white focus:ring-2 focus:ring-violet-200"
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="text-[11.5px] text-ink-mute">
              Gemini가 세그먼트를 나누고 자연스러운 발화 단위로 만듭니다.
            </p>
            <button
              type="button"
              onClick={importScript}
              disabled={importing || !raw.trim()}
              className="inline-flex items-center gap-1 rounded-btn bg-violet-600 px-3 py-2 text-[12.5px] font-bold text-white transition hover:bg-violet-700 disabled:opacity-60"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {importing ? "분석 중..." : "AI 세그먼트화"}
            </button>
          </div>
          {error && <p className="mt-2 text-[12px] text-danger">{error}</p>}
        </div>
      </div>
    </section>
  );
}
