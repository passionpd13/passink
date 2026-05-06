"use client";

import { useTransition } from "react";
import { Camera, CheckCircle2, X } from "lucide-react";
import { disconnectInstagram } from "@/app/app/instagram/actions";

export function InstagramHeader({
  account
}: {
  account: { username: string; followerCount: number } | null;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="flex items-center gap-2 text-[24px] font-bold tracking-tight text-ink">
        인스타DM
        {account ? (
          <span className="inline-flex items-center gap-1 rounded-pill bg-success-soft px-2.5 py-0.5 text-[11.5px] font-bold text-success">
            <CheckCircle2 className="h-3 w-3" />@{account.username}
          </span>
        ) : (
          <span className="rounded-pill bg-ink px-3 py-1 text-[12px] font-semibold text-white">
            <span className="inline-flex items-center gap-1.5">
              <Camera className="h-3.5 w-3.5" />
              인스타그램 연결하기
            </span>
          </span>
        )}
      </h1>
      {account && (
        <button
          type="button"
          onClick={() => {
            if (!confirm("연동을 해제할까요?")) return;
            startTransition(() => {
              void disconnectInstagram();
            });
          }}
          disabled={pending}
          className="inline-flex items-center gap-1 rounded-pill bg-bg-subtle px-3 py-1 text-[12px] font-medium text-ink-soft hover:bg-line"
        >
          <X className="h-3.5 w-3.5" />
          연동 해제
        </button>
      )}
    </div>
  );
}
