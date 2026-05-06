"use client";

import { useState, useTransition } from "react";
import { Link2 } from "lucide-react";
import { createShortUrl } from "@/app/app/short-url/actions";
import { SHORT_DOMAIN } from "@/lib/short-url";

export function CreateForm() {
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const submit = () => {
    setError(null);
    startTransition(async () => {
      const res = await createShortUrl({ target: url });
      if (!res.ok) setError(res.error);
      else setUrl("");
    });
  };

  return (
    <div className="mx-auto max-w-[760px]">
      <div className="text-center text-[13.5px] text-ink-soft">
        긴 주소를 짧고 기억하기 쉬운 링크로 만드세요.
      </div>
      <div className="mt-1.5 flex items-center justify-center gap-1.5 text-[13px] text-ink-soft">
        <span>변경된 도메인</span>
        <span className="inline-flex items-center gap-1 rounded-pill bg-brand-soft px-2.5 py-0.5 text-[12.5px] font-semibold text-brand">
          <Link2 className="h-3 w-3 -rotate-45" />
          {SHORT_DOMAIN}/
        </span>
        <span>주소가 생성됩니다.</span>
      </div>

      <div className="mt-5 rounded-card border-2 border-brand/40 bg-white p-4 shadow-card">
        <div className="text-[12.5px] font-medium text-ink-soft">단축할 긴 URL 입력</div>
        <div className="mt-2 flex items-center gap-2">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") submit();
            }}
            placeholder="https://example.com/very-long-url"
            className="flex-1 rounded-btn bg-bg-subtle px-3 py-2.5 text-[14px] outline-none transition focus:bg-white focus:ring-2 focus:ring-brand/30"
          />
          <button
            type="button"
            onClick={submit}
            disabled={pending}
            className="rounded-btn bg-ink px-5 py-2.5 text-[13.5px] font-bold text-white transition hover:bg-ink/90 disabled:opacity-60"
          >
            {pending ? "생성 중..." : "단축하기"}
          </button>
        </div>
        {error && <p className="mt-2 text-[12.5px] text-danger">{error}</p>}
      </div>
    </div>
  );
}
