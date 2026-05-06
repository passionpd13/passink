"use client";

import { useState, useTransition } from "react";
import { Camera, X } from "lucide-react";
import { connectDemoInstagram } from "@/app/app/instagram/actions";

export function ConnectionGate({ message }: { message?: string }) {
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const submit = () => {
    setError(null);
    startTransition(async () => {
      const res = await connectDemoInstagram({ username });
      if (!res.ok) setError(res.error);
      else setOpen(false);
    });
  };

  return (
    <>
      <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70 backdrop-blur-sm">
        <div className="w-[320px] rounded-card border border-line bg-white p-6 text-center shadow-pop">
          <div className="ig-gradient mx-auto grid h-14 w-14 place-items-center rounded-full text-white shadow-card">
            <Camera className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-[16px] font-bold text-ink">
            인스타그램 연동하고
            <br />
            Passink와 함께 성장해 보세요!
          </h3>
          <p className="mt-2 text-[12.5px] text-ink-soft">
            {message ?? "24시간 자동 DM 발송이 가져다주는\n놀라운 계정 성장 추이를 직접 확인하세요."}
          </p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mt-4 w-full rounded-pill bg-ink py-3 text-[13.5px] font-bold text-white transition hover:bg-ink/90"
          >
            무료로 내 계정 연결하기
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-[400px] rounded-card bg-white p-6 shadow-pop">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-ink">인스타그램 연결 (데모)</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-7 w-7 place-items-center rounded-full text-ink-soft hover:bg-bg-subtle"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-[12px] text-ink-soft">
              실제 Meta Graph API 연동은 비즈니스 계정과 앱 심사가 필요합니다. 현재는 데모 연결로
              모든 기능을 미리 사용해 보실 수 있어요.
            </p>
            <label className="mt-4 block text-[12.5px] font-medium text-ink-soft">
              인스타그램 사용자명
            </label>
            <input
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="@yeongjin"
              className="mt-1.5 w-full rounded-btn border border-line bg-bg-subtle px-3 py-2.5 text-[14px] outline-none focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
              onKeyDown={(e) => e.key === "Enter" && submit()}
            />
            {error && <p className="mt-2 text-[12.5px] text-danger">{error}</p>}
            <button
              type="button"
              onClick={submit}
              disabled={pending}
              className="mt-4 w-full rounded-btn bg-brand py-3 text-[13.5px] font-bold text-white transition hover:bg-brand-hover disabled:opacity-60"
            >
              {pending ? "연결 중..." : "연결"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
