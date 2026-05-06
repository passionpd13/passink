"use client";

import { useState, useTransition } from "react";
import { Check, Copy } from "lucide-react";
import { makeAffiliateShortUrl } from "@/app/app/coupang/actions";
import { SHORT_DOMAIN } from "@/lib/short-url";
import { cn } from "@/lib/cn";

export function UrlBuilderTab() {
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();

  const submit = () => {
    setError(null);
    setCode(null);
    startTransition(async () => {
      const res = await makeAffiliateShortUrl(url);
      if (!res.ok) setError(res.error);
      else setCode(res.code);
    });
  };

  const copy = async () => {
    if (!code) return;
    await navigator.clipboard.writeText(`https://${SHORT_DOMAIN}/${code}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="mx-auto mt-10 max-w-[760px]">
      <div className="rounded-card border border-line bg-white p-5 shadow-card">
        <h3 className="text-[14px] font-bold text-ink">쿠팡 상품 URL → 파트너스 단축 링크</h3>
        <p className="mt-1 text-[12.5px] text-ink-soft">
          쿠팡 상품 페이지 주소를 붙여 넣으면 파트너스 딥링크가 자동 생성되고, 바로 {SHORT_DOMAIN} 단축 URL로 만듭니다.
        </p>
        <div className="mt-4 flex gap-2">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="https://www.coupang.com/vp/products/..."
            className="flex-1 rounded-btn border border-line bg-bg-subtle px-3 py-2.5 text-[13.5px] outline-none focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
          />
          <button
            type="button"
            onClick={submit}
            disabled={pending}
            className="rounded-btn bg-ink px-5 py-2.5 text-[13.5px] font-bold text-white transition hover:bg-ink/90 disabled:opacity-60"
          >
            {pending ? "생성 중..." : "변환"}
          </button>
        </div>
        {error && <p className="mt-2 text-[12.5px] text-danger">{error}</p>}
        {code && (
          <button
            type="button"
            onClick={copy}
            className={cn(
              "mt-4 flex w-full items-center justify-center gap-2 rounded-btn py-3 text-[13.5px] font-bold transition",
              copied
                ? "bg-success-soft text-success"
                : "bg-brand-soft text-brand hover:bg-brand hover:text-white"
            )}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" /> 복사 완료
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" /> {SHORT_DOMAIN}/{code} 복사
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
