"use client";

import { useRef, useState, useTransition } from "react";
import {
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Clipboard,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Sparkles,
  Wand2,
  X
} from "lucide-react";
import { cn } from "@/lib/cn";
import { analyzeImage } from "@/app/app/remix/find/actions";
import { compressImage, copyImageToClipboard } from "@/lib/client/image";
import type { ImageAnalysis } from "@/lib/pipeline/vision";

type Target = {
  key: string;
  label: string;
  sub: string;
  href: string;
  bg: string;
  logo: string;
};

const IMAGE_TARGETS: Target[] = [
  {
    key: "taobao",
    label: "타오바오 拍立淘",
    sub: "메인 → 검색창 카메라 아이콘",
    href: "https://www.taobao.com/",
    bg: "bg-orange-500",
    logo: "淘"
  },
  {
    key: "1688",
    label: "1688 找原图",
    sub: "도매·원본 자동 매칭",
    href: "https://s.1688.com/youyuan/index.htm",
    bg: "bg-orange-400",
    logo: "1688"
  },
  {
    key: "lens",
    label: "Google Lens",
    sub: "글로벌 비주얼 매칭",
    href: "https://lens.google.com/",
    bg: "bg-gradient-to-br from-sky-400 via-emerald-400 to-amber-400",
    logo: "G"
  }
];

const KEYWORD_PLATFORMS: {
  key: keyof ImageAnalysis["searchQueries"];
  label: string;
  build: (q: string) => string;
  bg: string;
}[] = [
  {
    key: "taobao",
    label: "타오바오",
    build: (q) => `https://s.taobao.com/search?q=${encodeURIComponent(q)}`,
    bg: "bg-orange-500"
  },
  {
    key: "1688",
    label: "1688",
    build: (q) => `https://s.1688.com/selloffer/offer_search.htm?keywords=${encodeURIComponent(q)}`,
    bg: "bg-orange-400"
  },
  {
    key: "douyin",
    label: "Douyin",
    build: (q) => `https://www.douyin.com/search/${encodeURIComponent(q)}?type=video`,
    bg: "bg-zinc-900"
  },
  {
    key: "tiktok",
    label: "TikTok",
    build: (q) => `https://www.tiktok.com/search/video?q=${encodeURIComponent(q)}`,
    bg: "bg-pink-500"
  }
];

export function ImageSearchPanel() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // platform image search state
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<{ kind: "ok" | "err"; msg: string } | null>(null);

  // Gemini opt-in
  const [aiOpen, setAiOpen] = useState(false);
  const [analysis, setAnalysis] = useState<ImageAnalysis | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiPending, startAi] = useTransition();

  const onFile = async (file: File | null | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("이미지 파일만 업로드할 수 있어요.");
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setError("원본 이미지가 너무 커요(25MB 초과).");
      return;
    }
    try {
      const dataUrl = await compressImage(file, { maxDim: 1280, quality: 0.85 });
      setPreview(dataUrl);
      setError(null);
      setAnalysis(null);
      setAiError(null);
      setToast(null);
    } catch {
      setError("이미지를 불러오지 못했어요.");
    }
  };

  const reset = () => {
    setPreview(null);
    setAnalysis(null);
    setError(null);
    setAiError(null);
    setToast(null);
    setAiOpen(false);
  };

  const copyAndOpen = async (target: Target) => {
    if (!preview) return;
    setBusy(target.key);
    setToast(null);
    const ok = await copyImageToClipboard(preview);
    if (!ok) {
      setToast({
        kind: "err",
        msg: "브라우저가 클립보드 이미지 복사를 지원하지 않아요. 우측 다운로드 버튼을 사용해 주세요."
      });
      setBusy(null);
      return;
    }
    window.open(target.href, "_blank", "noopener,noreferrer");
    setToast({
      kind: "ok",
      msg: `이미지가 복사됐어요. ${target.label} 새 탭에서 카메라 아이콘을 누르거나 Ctrl+V로 붙여넣으세요.`
    });
    setBusy(null);
  };

  const downloadImage = () => {
    if (!preview) return;
    const a = document.createElement("a");
    a.href = preview;
    const ext = preview.match(/^data:image\/([a-z]+)/i)?.[1] ?? "jpg";
    a.download = `passink-search-${Date.now()}.${ext === "jpeg" ? "jpg" : ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const runAi = () => {
    if (!preview) return;
    setAiError(null);
    setAiOpen(true);
    startAi(async () => {
      const res = await analyzeImage(preview);
      if (!res.ok) setAiError(formatError(res.error));
      else setAnalysis(res.analysis);
    });
  };

  return (
    <section className="rounded-card border border-line bg-white p-6 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-pink-100 text-pink-500">
            <ImageIcon className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-[15px] font-bold text-ink">이미지로 상품 영상 찾기</h3>
            <p className="mt-0.5 text-[12px] text-ink-mute">
              상품 캡처 이미지를 붙여넣으면 한 번에 타오바오·1688에서 같은 이미지로 검색합니다.
            </p>
          </div>
        </div>
        {preview && (
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 rounded-pill bg-bg-subtle px-2.5 py-1 text-[11px] font-semibold text-ink-soft hover:bg-line"
          >
            <RotateCcw className="h-3 w-3" />
            다시 시작
          </button>
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        {/* Drop zone / preview */}
        <label
          onDragEnter={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            onFile(e.dataTransfer.files?.[0]);
          }}
          onPaste={(e) => {
            const item = Array.from(e.clipboardData.items).find((i) =>
              i.type.startsWith("image/")
            );
            onFile(item?.getAsFile() ?? null);
          }}
          className={cn(
            "relative grid min-h-[280px] cursor-pointer place-items-center overflow-hidden rounded-card border-2 border-dashed bg-bg-subtle/40 p-3 text-center transition",
            drag ? "border-violet-400 bg-violet-50" : "border-line hover:border-violet-300 hover:bg-violet-50/40"
          )}
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="max-h-[280px] rounded-card object-contain" />
          ) : (
            <div>
              <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-violet-100 text-violet-500">
                <Camera className="h-5 w-5" />
              </span>
              <div className="text-[14px] font-bold text-ink">이미지를 업로드하거나 붙여넣으세요</div>
              <p className="mt-1 max-w-[260px] text-[11.5px] leading-relaxed text-ink-mute">
                <kbd className="rounded bg-white px-1 py-0.5 text-[11px] shadow-sm">Ctrl</kbd>+
                <kbd className="rounded bg-white px-1 py-0.5 text-[11px] shadow-sm">V</kbd> /
                드래그·드롭 / 클릭 후 파일 선택
              </p>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  fileRef.current?.click();
                }}
                className="mt-3 inline-flex items-center gap-1.5 rounded-btn bg-violet-600 px-4 py-2 text-[12.5px] font-semibold text-white transition hover:bg-violet-700"
              >
                <Sparkles className="h-3.5 w-3.5" />
                파일 선택
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => onFile(e.target.files?.[0])}
              />
            </div>
          )}
        </label>

        {/* Right: primary platform image-search */}
        <div className="min-w-0">
          {!preview ? (
            <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-card border border-dashed border-line bg-bg-subtle/30 p-6 text-center">
              <Sparkles className="mb-2 h-5 w-5 text-violet-400" />
              <p className="text-[12.5px] text-ink-mute">
                좌측에 이미지를 넣으면 타오바오/1688에서 같은 이미지로 바로 검색할 수 있어요.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-violet-700">
                플랫폼 이미지 검색
              </div>

              <div className="grid grid-cols-1 gap-2">
                {IMAGE_TARGETS.map((t) => {
                  const active = busy === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => copyAndOpen(t)}
                      disabled={busy !== null}
                      className={cn(
                        "group flex items-center gap-3 rounded-card border bg-white p-3 text-left transition disabled:opacity-60",
                        active
                          ? "border-violet-400 ring-2 ring-violet-200"
                          : "border-line hover:border-violet-400 hover:bg-violet-50"
                      )}
                    >
                      <span
                        className={cn(
                          "grid h-11 w-11 shrink-0 place-items-center rounded-md text-[11px] font-bold text-white",
                          t.bg
                        )}
                      >
                        {t.logo}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13.5px] font-bold text-ink">{t.label}</span>
                          {active ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-violet-500" />
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-pill bg-violet-50 px-2 py-0.5 text-[10.5px] font-semibold text-violet-700">
                              <Clipboard className="h-2.5 w-2.5" />
                              복사 + 새 탭
                            </span>
                          )}
                        </div>
                        <div className="truncate text-[11.5px] text-ink-mute">{t.sub}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {toast && (
                <div
                  className={cn(
                    "flex items-start gap-2 rounded-btn border px-3 py-2 text-[12px]",
                    toast.kind === "ok"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-rose-200 bg-rose-50 text-rose-700"
                  )}
                >
                  {toast.kind === "ok" ? (
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <X className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>{toast.msg}</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-1">
                <p className="text-[11px] text-ink-mute">
                  💡 Douyin·TikTok은 웹 이미지 검색을 지원하지 않아요.
                </p>
                <button
                  type="button"
                  onClick={downloadImage}
                  className="inline-flex items-center gap-1 rounded-pill border border-line bg-white px-2.5 py-1 text-[11px] font-semibold text-ink-soft hover:bg-bg-subtle"
                >
                  <Download className="h-3 w-3" />
                  이미지 파일 저장
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-3 flex items-start gap-1.5 rounded-btn border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] text-rose-700">
              <X className="mt-0.5 h-3.5 w-3.5" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>

      {preview && (
        <details
          className="mt-5 rounded-card border border-line bg-bg-subtle/30"
          open={aiOpen}
          onToggle={(e) => setAiOpen((e.target as HTMLDetailsElement).open)}
        >
          <summary className="flex cursor-pointer items-center justify-between gap-2 px-4 py-3 text-[12.5px]">
            <span className="inline-flex items-center gap-2 font-semibold text-ink">
              <Wand2 className="h-3.5 w-3.5 text-violet-500" />
              AI로 키워드 뽑기 (선택)
              <span className="rounded-pill bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-700">
                Gemini
              </span>
            </span>
            {aiOpen ? (
              <ChevronUp className="h-3.5 w-3.5 text-ink-mute" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-ink-mute" />
            )}
          </summary>
          <div className="border-t border-line p-4">
            {!analysis && !aiPending && !aiError && (
              <button
                type="button"
                onClick={runAi}
                className="inline-flex items-center gap-1.5 rounded-btn bg-violet-600 px-3.5 py-2 text-[12.5px] font-semibold text-white transition hover:bg-violet-700"
              >
                <Sparkles className="h-3.5 w-3.5" />
                키워드 분석 시작
              </button>
            )}

            {aiPending && (
              <div className="inline-flex items-center gap-2 text-[12.5px] text-violet-600">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Gemini로 분석 중...
              </div>
            )}

            {aiError && (
              <div className="rounded-btn bg-rose-50 px-3 py-2 text-[12px] text-rose-700">
                {aiError}
              </div>
            )}

            {analysis && (
              <div className="flex flex-col gap-3">
                <div className="rounded-card border border-line bg-white p-3">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[15px] font-bold text-ink">
                      {analysis.productCategoryKo}
                    </span>
                    {analysis.brand && (
                      <span className="rounded-pill bg-violet-100 px-2 py-0.5 text-[10.5px] font-bold text-violet-700">
                        {analysis.brand}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[12.5px] text-ink-soft">{analysis.productName}</p>
                  {analysis.features.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {analysis.features.map((f) => (
                        <span
                          key={f}
                          className="rounded-pill bg-bg-subtle px-2 py-0.5 text-[11px] text-ink"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {KEYWORD_PLATFORMS.map((p) => {
                    const q = analysis.searchQueries[p.key];
                    if (!q) return null;
                    return (
                      <a
                        key={p.key}
                        href={p.build(q)}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex items-center gap-2 rounded-btn border border-line bg-white p-2.5 text-left transition hover:border-violet-300 hover:bg-violet-50"
                      >
                        <span
                          className={cn(
                            "grid h-8 w-8 shrink-0 place-items-center rounded-md text-[10px] font-bold text-white",
                            p.bg
                          )}
                        >
                          {p.label === "타오바오" ? "淘" : p.label.slice(0, 2)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12px] font-bold text-ink">{p.label}</span>
                            <ExternalLink className="h-3 w-3 text-ink-mute group-hover:text-violet-500" />
                          </div>
                          <div className="truncate text-[11px] text-ink-mute">{q}</div>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </details>
      )}
    </section>
  );
}

function formatError(msg: string) {
  if (msg === "GEMINI_NOT_CONFIGURED") {
    return "Gemini API 키가 설정되지 않았습니다. 설정 페이지에서 키를 입력해 주세요.";
  }
  if (msg === "BAD_IMAGE") return "이미지 형식을 인식하지 못했습니다.";
  if (msg.startsWith("GEMINI_HTTP_404")) return "Gemini 모델이 변경됐습니다. 잠시 후 다시 시도해 주세요.";
  if (msg.startsWith("GEMINI_HTTP_")) return `Gemini 호출 실패: ${msg}`;
  return msg;
}
