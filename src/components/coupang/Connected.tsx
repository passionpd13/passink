"use client";

import { useTransition } from "react";
import { CheckCircle2, X } from "lucide-react";
import { disconnectCoupang } from "@/app/app/coupang/actions";

export function ConnectedBanner({ accessKey }: { accessKey: string }) {
  const [pending, startTransition] = useTransition();
  const masked = accessKey.slice(0, 4) + "…" + accessKey.slice(-4);
  return (
    <div className="mx-auto mt-6 flex max-w-[760px] items-center justify-between gap-3 rounded-pill border border-success/30 bg-success-soft px-4 py-2 text-[12.5px]">
      <span className="inline-flex items-center gap-1.5 font-semibold text-success">
        <CheckCircle2 className="h-4 w-4" />
        연동 완료 — {masked}
      </span>
      <button
        type="button"
        onClick={() => {
          if (!confirm("연동을 해제할까요?")) return;
          startTransition(() => {
            void disconnectCoupang();
          });
        }}
        disabled={pending}
        className="inline-flex items-center gap-1 rounded-pill px-2 py-1 text-[11.5px] font-medium text-ink-soft hover:bg-white"
      >
        <X className="h-3 w-3" />
        해제
      </button>
    </div>
  );
}
