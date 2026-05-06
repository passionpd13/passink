"use client";

import { useState } from "react";
import { ChevronUp, FileText, Mic2, Search, Send, Sparkles, Subtitles, X } from "lucide-react";

const STEPS = [
  {
    icon: <Search className="h-4 w-4" />,
    title: "영상 가져오기",
    desc: "영상 찾기 메뉴에서 영상을 검색하거나, 직접 파일을 불러오세요."
  },
  {
    icon: <FileText className="h-4 w-4" />,
    title: "대본 추출·번역",
    desc: "AI가 원본 음성/자막을 인식해 대본을 만들고 한국어로 번역합니다."
  },
  {
    icon: <Mic2 className="h-4 w-4" />,
    title: "AI 더빙",
    desc: "원하는 AI 성우를 선택하면 한국어 음성으로 더빙됩니다."
  },
  {
    icon: <Sparkles className="h-4 w-4" />,
    title: "외국어 지우기",
    desc: "외국어 자막이나 워터마크가 있다면 내보내기 설정에서 지울 수 있습니다."
  },
  {
    icon: <Subtitles className="h-4 w-4" />,
    title: "자막 편집",
    desc: "타임라인에서 자막을 선택하고 스타일과 문구를 다듬어보세요."
  },
  {
    icon: <Send className="h-4 w-4" />,
    title: "내보내기",
    desc: "완성본을 확인한 뒤 쇼츠·릴스용 영상으로 저장합니다."
  }
];

export function StartGuide() {
  const [open, setOpen] = useState(true);
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed right-4 top-32 z-10 inline-flex items-center gap-1.5 rounded-pill bg-violet-100 px-3 py-1.5 text-[12px] font-semibold text-violet-700 shadow-card hover:bg-violet-200"
      >
        <ChevronUp className="h-3 w-3" />
        시작 가이드 보기
      </button>
    );
  }
  return (
    <aside className="rounded-card border border-line bg-white p-5 shadow-card">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-violet-100 text-violet-600">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <div className="text-[14px] font-bold text-ink">시작 가이드</div>
            <div className="text-[11.5px] text-ink-mute">처음이신가요? 따라해보세요!</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="닫기"
          className="grid h-7 w-7 place-items-center rounded-full text-ink-soft hover:bg-bg-subtle"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <ol className="mt-4 space-y-2.5">
        {STEPS.map((s, i) => (
          <li
            key={s.title}
            className="flex items-start gap-2.5 rounded-card border border-line bg-bg-subtle/50 p-3 transition hover:bg-bg-subtle"
          >
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-violet-500 text-[11px] font-bold text-white">
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[13px] font-bold text-ink">
                <span className="text-violet-500">{s.icon}</span>
                {s.title}
              </div>
              <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-mute">
                {s.desc}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </aside>
  );
}
