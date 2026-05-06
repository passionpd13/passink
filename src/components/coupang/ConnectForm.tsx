"use client";

import { useState, useTransition } from "react";
import { Info } from "lucide-react";
import { connectCoupang } from "@/app/app/coupang/actions";

export function ConnectForm() {
  const [accessKey, setAccessKey] = useState("");
  const [secretKey, setSecretKey] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const submit = () => {
    setError(null);
    startTransition(async () => {
      const res = await connectCoupang({ accessKey, secretKey, agreed });
      if (!res.ok) setError(res.error);
    });
  };

  return (
    <div className="mx-auto mt-10 max-w-[760px] rounded-card border border-line bg-white p-6 shadow-card">
      <h2 className="text-[16px] font-bold text-ink">쿠팡 파트너스 API 연동</h2>
      <p className="mt-1 text-[13px] text-ink-soft">
        쿠팡 파트너스 수익 통계 조회 및 상품 링크 자동 생성을 위해 API 키를 입력해주세요.
      </p>

      <div className="mt-4 flex items-start gap-2 rounded-card bg-bg-subtle p-4">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
        <div className="text-[12.5px] text-ink-soft">
          <div className="font-bold text-ink">API 키는 어디서 찾나요?</div>
          <div className="mt-1 leading-relaxed">
            내 Access Key와 Secret Key는{" "}
            <a
              href="https://partners.coupang.com"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-brand hover:underline"
            >
              쿠팡 파트너스
            </a>{" "}
            최고 상단 메뉴 <strong>"추가 기능 &gt; 파트너스 API"</strong> 메뉴에서 확인해 주세요.
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        <label className="block">
          <div className="mb-1.5 text-[12.5px] font-bold text-ink">Access Key</div>
          <input
            value={accessKey}
            onChange={(e) => setAccessKey(e.target.value)}
            placeholder="영문, 숫자로 구성된 Access Key"
            className="w-full rounded-btn border border-line bg-white px-3 py-2.5 text-[13.5px] outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
        </label>
        <label className="block">
          <div className="mb-1.5 text-[12.5px] font-bold text-ink">Secret Key</div>
          <input
            type="password"
            value={secretKey}
            onChange={(e) => setSecretKey(e.target.value)}
            placeholder="Secret Key"
            className="w-full rounded-btn border border-line bg-white px-3 py-2.5 text-[13.5px] outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
        </label>
      </div>

      <label className="mt-4 flex cursor-pointer items-center gap-2 rounded-btn bg-bg-subtle px-3 py-2.5 text-[12.5px] text-ink-soft">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="h-4 w-4 accent-brand"
        />
        <span>
          [필수] 파트너스 연동 서비스 이용을 위한 기본{" "}
          <a href="#" className="font-semibold text-brand hover:underline">
            이용약관
          </a>{" "}
          및{" "}
          <a href="#" className="font-semibold text-brand hover:underline">
            개인정보처리방침
          </a>
          에 모두 동의합니다.
        </span>
      </label>

      {error && <p className="mt-3 text-[12.5px] text-danger">{error}</p>}

      <button
        type="button"
        onClick={submit}
        disabled={pending}
        className="mt-5 w-full rounded-btn bg-ink py-3.5 text-[14.5px] font-bold text-white transition hover:bg-ink/90 disabled:opacity-60"
      >
        {pending ? "연동 중..." : "연동하기"}
      </button>
    </div>
  );
}
