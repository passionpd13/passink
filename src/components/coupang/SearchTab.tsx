"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { Check, Copy, Search, Sparkles } from "lucide-react";
import { makeAffiliateShortUrl, runProductSearch } from "@/app/app/coupang/actions";
import type { CoupangProduct } from "@/lib/coupang";
import { SHORT_DOMAIN } from "@/lib/short-url";
import { cn } from "@/lib/cn";

export function SearchTab() {
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState<CoupangProduct[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const search = () => {
    if (!keyword.trim()) return;
    setError(null);
    startTransition(async () => {
      const res = await runProductSearch(keyword);
      if (!res.ok) {
        setError(res.error);
        setResults([]);
      } else {
        setResults(res.products);
      }
    });
  };

  return (
    <div className="mx-auto mt-8 max-w-[1000px]">
      <div className="rounded-card border border-line bg-white p-4 shadow-card">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && search()}
              placeholder="상품명 또는 키워드 (예: 무선 선풍기)"
              className="w-full rounded-pill bg-bg-subtle py-2.5 pl-10 pr-4 text-[13.5px] outline-none focus:bg-white focus:ring-2 focus:ring-brand/30"
            />
          </div>
          <button
            type="button"
            onClick={search}
            disabled={pending}
            className="rounded-btn bg-brand px-5 py-2.5 text-[13.5px] font-bold text-white transition hover:bg-brand-hover disabled:opacity-60"
          >
            {pending ? "검색 중..." : "검색"}
          </button>
        </div>
        {error && <p className="mt-3 text-[12.5px] text-danger">{error}</p>}
      </div>

      {results.length === 0 ? (
        <div className="mt-10 rounded-card border border-dashed border-line py-14 text-center text-[13px] text-ink-mute">
          <Sparkles className="mx-auto mb-2 h-5 w-5 text-brand" />
          키워드를 입력하면 쿠팡 파트너스 상품을 가져옵니다.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {results.map((p) => (
            <ProductCard key={p.productId} p={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function ProductCard({ p }: { p: CoupangProduct }) {
  const [shortCode, setShortCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();

  const make = () => {
    setError(null);
    startTransition(async () => {
      const res = await makeAffiliateShortUrl(p.productUrl);
      if (!res.ok) setError(res.error);
      else setShortCode(res.code);
    });
  };

  const copy = async () => {
    if (!shortCode) return;
    await navigator.clipboard.writeText(`https://${SHORT_DOMAIN}/${shortCode}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-card border border-line bg-white shadow-card">
      <div className="relative aspect-square bg-bg-subtle">
        {p.productImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={p.productImage}
            alt=""
            className="h-full w-full object-cover"
          />
        )}
        {p.isRocket && (
          <span className="absolute left-2 top-2 rounded-pill bg-blue-500 px-2 py-0.5 text-[10px] font-bold text-white">
            로켓배송
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <div className="line-clamp-2 text-[12.5px] text-ink">{p.productName}</div>
        <div className="text-[14px] font-bold text-ink">
          {p.productPrice.toLocaleString()}원
        </div>
        <div className="mt-auto pt-2">
          {shortCode ? (
            <button
              type="button"
              onClick={copy}
              className={cn(
                "flex w-full items-center justify-center gap-1.5 rounded-btn py-2 text-[12.5px] font-bold transition",
                copied
                  ? "bg-success-soft text-success"
                  : "bg-brand-soft text-brand hover:bg-brand hover:text-white"
              )}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  복사 완료
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  {SHORT_DOMAIN}/{shortCode}
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={make}
              disabled={pending}
              className="w-full rounded-btn bg-ink py-2 text-[12.5px] font-bold text-white transition hover:bg-ink/90 disabled:opacity-60"
            >
              {pending ? "생성 중..." : "내 링크 만들기"}
            </button>
          )}
        </div>
        {error && <p className="text-[11px] text-danger">{error}</p>}
      </div>
    </div>
  );
}
