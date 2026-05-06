"use client";

import { useState, useTransition } from "react";
import { Link2, Search, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { createProjectFromUrl } from "@/app/app/remix/actions";

export function UrlImportForm() {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const submit = () => {
    setError(null);
    startTransition(async () => {
      const res = await createProjectFromUrl({ url: value });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setValue("");
      router.push("/app/remix");
    });
  };

  return (
    <section className="rounded-card border border-line bg-white p-6 shadow-card">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-violet-100 text-violet-600">
          <Link2 className="h-4 w-4 -rotate-45" />
        </span>
        <div className="flex-1">
          <h3 className="text-[15px] font-bold text-ink">URL로 영상 가져오기</h3>
          <p className="mt-0.5 text-[12px] text-ink-mute">
            <span className="font-medium text-ink-soft">*</span> 타오바오, 1688, 도우인의 링크만 다운로드를 지원합니다.
          </p>
          <p className="text-[12px] text-ink-mute">
            <span className="font-medium text-ink-soft">*</span> 한국어로 검색어를 입력하면 자동으로 현지 언어로 번역되어 각 플랫폼의 상품/영상을 검색할 수 있습니다.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-pill bg-bg-subtle px-3 py-1 text-[11.5px] font-semibold text-ink-soft hover:bg-line"
        >
          <Sparkles className="h-3 w-3 text-violet-500" />
          영상 다운로드 가이드
        </button>
      </div>

      <div className="mt-5 flex gap-2 rounded-btn border border-line bg-bg-subtle px-3 py-1 transition focus-within:border-violet-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-violet-200">
        <Search className="h-4 w-4 self-center text-ink-mute" />
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="상품 상세 URL 또는 검색어를 입력하세요"
          className="flex-1 bg-transparent py-2 text-[13.5px] outline-none"
        />
        <button
          type="button"
          onClick={submit}
          disabled={pending}
          className="my-1 rounded-btn bg-violet-600 px-4 text-[12.5px] font-semibold text-white transition hover:bg-violet-700 disabled:opacity-60"
        >
          {pending ? "추가 중..." : "가져오기"}
        </button>
      </div>
      {error && <p className="mt-2 text-[12.5px] text-danger">{error}</p>}
    </section>
  );
}
