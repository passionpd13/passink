"use client";

import { useState, useTransition } from "react";
import { Plus, Send, Trash2, Users } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  createCampaign,
  deleteCampaign,
  startCampaign
} from "@/app/app/instagram/actions";

type Row = {
  id: string;
  name: string;
  message: string;
  audience: string;
  recipients: number;
  sent: number;
  status: string;
  createdAt: Date | string;
  sentAt: Date | string | null;
};

export function CampaignTab({ items }: { items: Row[] }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState("followers");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const submit = () => {
    setError(null);
    startTransition(async () => {
      const res = await createCampaign({ name, message, audience });
      if (!res.ok) setError(res.error);
      else {
        setOpen(false);
        setName("");
        setMessage("");
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[15px] font-bold text-ink">단체 발송</h3>
          <p className="text-[12.5px] text-ink-mute">
            팔로워 또는 참여자에게 한 번에 DM을 발송합니다. (Meta 정책 준수: 24h 윈도우 등)
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-btn bg-brand px-4 py-2.5 text-[13.5px] font-semibold text-white transition hover:bg-brand-hover"
        >
          <Plus className="h-4 w-4" />새 발송
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-card border border-dashed border-line py-14 text-center text-[13px] text-ink-mute">
          <Send className="mx-auto mb-2 h-6 w-6 text-blue-500" />
          아직 등록된 발송이 없습니다.
        </div>
      ) : (
        <ul className="space-y-2">
          {items.map((it) => (
            <CampaignRow key={it.id} row={it} />
          ))}
        </ul>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-[480px] rounded-card bg-white p-6 shadow-pop">
            <h3 className="text-[15px] font-bold text-ink">새 단체 발송</h3>
            <div className="mt-4 space-y-3">
              <label className="block">
                <div className="mb-1 text-[12px] font-medium text-ink-soft">이름</div>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="예: 6월 신상 안내"
                  className="w-full rounded-btn border border-line bg-bg-subtle px-3 py-2 text-[13.5px] outline-none focus:border-brand focus:bg-white"
                />
              </label>
              <div>
                <div className="mb-1 text-[12px] font-medium text-ink-soft">대상</div>
                <div className="flex flex-wrap gap-2">
                  {[
                    { v: "followers", l: "전체 팔로워" },
                    { v: "engaged", l: "최근 참여자" },
                    { v: "custom", l: "커스텀" }
                  ].map((o) => (
                    <button
                      key={o.v}
                      type="button"
                      onClick={() => setAudience(o.v)}
                      className={cn(
                        "rounded-pill px-3 py-1 text-[12.5px] transition",
                        audience === o.v
                          ? "bg-ink text-white"
                          : "bg-bg-subtle text-ink-soft hover:bg-line"
                      )}
                    >
                      {o.l}
                    </button>
                  ))}
                </div>
              </div>
              <label className="block">
                <div className="mb-1 text-[12px] font-medium text-ink-soft">메시지</div>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="안녕하세요! 6월 신상이 출시됐어요. 아래 링크에서 확인하실 수 있어요 💖"
                  className="w-full resize-none rounded-btn border border-line bg-bg-subtle px-3 py-2 text-[13.5px] outline-none focus:border-brand focus:bg-white"
                />
              </label>
            </div>
            {error && <p className="mt-2 text-[12.5px] text-danger">{error}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-btn px-4 py-2 text-[13px] text-ink-soft hover:bg-bg-subtle"
              >
                취소
              </button>
              <button
                type="button"
                onClick={submit}
                disabled={pending}
                className="rounded-btn bg-brand px-4 py-2 text-[13px] font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
              >
                {pending ? "저장 중..." : "저장"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CampaignRow({ row }: { row: Row }) {
  const [, startTransition] = useTransition();
  const audienceLabel =
    row.audience === "followers"
      ? "전체 팔로워"
      : row.audience === "engaged"
        ? "최근 참여자"
        : "커스텀";
  const statusColor =
    row.status === "done"
      ? "bg-success-soft text-success"
      : row.status === "sending"
        ? "bg-amber-100 text-amber-600"
        : "bg-bg-subtle text-ink-soft";
  return (
    <li className="rounded-card border border-line bg-white p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[14px] font-bold text-ink">{row.name}</span>
            <span className={`rounded-pill px-2 py-0.5 text-[11px] font-semibold ${statusColor}`}>
              {row.status === "done" ? "완료" : row.status === "sending" ? "발송 중" : "대기"}
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-ink-mute">
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {audienceLabel} · {row.recipients}명
            </span>
            <span>발송 {row.sent}건</span>
          </div>
          <div className="mt-2 line-clamp-2 text-[13px] text-ink-soft">{row.message}</div>
        </div>
        <div className="flex flex-col gap-2">
          {row.status !== "done" && (
            <button
              type="button"
              onClick={() => {
                if (!confirm("지금 발송할까요? (데모)")) return;
                startTransition(() => void startCampaign(row.id));
              }}
              className="inline-flex items-center gap-1 rounded-btn bg-ink px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-ink/90"
            >
              <Send className="h-3.5 w-3.5" />
              발송
            </button>
          )}
          <button
            type="button"
            aria-label="삭제"
            onClick={() => {
              if (!confirm("이 발송 작업을 삭제할까요?")) return;
              startTransition(() => void deleteCampaign(row.id));
            }}
            className="grid h-7 w-7 place-items-center self-end rounded-full text-ink-soft hover:bg-danger-soft hover:text-danger"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </li>
  );
}
