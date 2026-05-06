"use client";

import { useState, useTransition } from "react";
import { Bot, Plus, Trash2 } from "lucide-react";
import { Toggle } from "@/components/ui/Toggle";
import { cn } from "@/lib/cn";
import {
  createAutoReply,
  deleteAutoReply,
  toggleAutoReply
} from "@/app/app/instagram/actions";

type Row = {
  id: string;
  name: string;
  triggerType: string;
  triggerValue: string;
  message: string;
  active: boolean;
  sent: number;
  createdAt: Date | string;
};

export function AutoReplyTab({ items }: { items: Row[] }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [triggerType, setTriggerType] = useState("comment");
  const [triggerValue, setTriggerValue] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const submit = () => {
    setError(null);
    startTransition(async () => {
      const res = await createAutoReply({ name, triggerType, triggerValue, message });
      if (!res.ok) setError(res.error);
      else {
        setOpen(false);
        setName("");
        setTriggerValue("");
        setMessage("");
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[15px] font-bold text-ink">자동응답 캠페인</h3>
          <p className="text-[12.5px] text-ink-mute">
            트리거(댓글/키워드/DM 수신)에 따라 자동으로 DM을 발송합니다.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-btn bg-brand px-4 py-2.5 text-[13.5px] font-semibold text-white transition hover:bg-brand-hover"
        >
          <Plus className="h-4 w-4" />새 캠페인
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-card border border-dashed border-line py-14 text-center text-[13px] text-ink-mute">
          <Bot className="mx-auto mb-2 h-6 w-6 text-pink-500" />
          아직 등록된 자동응답이 없습니다.
        </div>
      ) : (
        <ul className="space-y-2">
          {items.map((it) => (
            <ReplyRow key={it.id} row={it} />
          ))}
        </ul>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-[480px] rounded-card bg-white p-6 shadow-pop">
            <h3 className="text-[15px] font-bold text-ink">새 자동응답 캠페인</h3>
            <div className="mt-4 space-y-3">
              <Field label="캠페인 이름">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="예: 신상 출시 알림"
                  className="w-full rounded-btn border border-line bg-bg-subtle px-3 py-2 text-[13.5px] outline-none focus:border-brand focus:bg-white"
                />
              </Field>
              <Field label="트리거">
                <div className="flex flex-wrap gap-2">
                  {[
                    { v: "comment", l: "댓글" },
                    { v: "keyword", l: "키워드" },
                    { v: "dm_received", l: "DM 수신" }
                  ].map((opt) => (
                    <button
                      key={opt.v}
                      type="button"
                      onClick={() => setTriggerType(opt.v)}
                      className={cn(
                        "rounded-pill px-3 py-1 text-[12.5px] transition",
                        triggerType === opt.v
                          ? "bg-ink text-white"
                          : "bg-bg-subtle text-ink-soft hover:bg-line"
                      )}
                    >
                      {opt.l}
                    </button>
                  ))}
                </div>
              </Field>
              <Field
                label={
                  triggerType === "comment"
                    ? "게시물 URL"
                    : triggerType === "keyword"
                      ? "트리거 키워드"
                      : "조건 (선택)"
                }
              >
                <input
                  value={triggerValue}
                  onChange={(e) => setTriggerValue(e.target.value)}
                  placeholder={
                    triggerType === "comment" ? "https://..." : "예: 가격, 구매, 링크"
                  }
                  className="w-full rounded-btn border border-line bg-bg-subtle px-3 py-2 text-[13.5px] outline-none focus:border-brand focus:bg-white"
                />
              </Field>
              <Field label="발송 메시지">
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="안녕하세요! 댓글 감사해요 💖 아래 링크에서 확인하실 수 있어요."
                  className="w-full resize-none rounded-btn border border-line bg-bg-subtle px-3 py-2 text-[13.5px] outline-none focus:border-brand focus:bg-white"
                />
              </Field>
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

function ReplyRow({ row }: { row: Row }) {
  const [, startTransition] = useTransition();
  const triggerLabel =
    row.triggerType === "comment"
      ? "댓글"
      : row.triggerType === "keyword"
        ? "키워드"
        : "DM 수신";
  return (
    <li className="flex items-start gap-3 rounded-card border border-line bg-white p-4 shadow-card">
      <span className="mt-0.5 grid h-9 w-9 place-items-center rounded-lg bg-pink-100 text-pink-500">
        <Bot className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-[14px] font-bold text-ink">{row.name}</span>
          <span className="rounded-pill bg-bg-subtle px-2 py-0.5 text-[11px] text-ink-soft">
            {triggerLabel}
          </span>
        </div>
        {row.triggerValue && (
          <div className="mt-0.5 truncate text-[12px] text-ink-mute">{row.triggerValue}</div>
        )}
        <div className="mt-1.5 line-clamp-2 text-[13px] text-ink-soft">{row.message}</div>
        <div className="mt-2 text-[11.5px] text-ink-mute">발송 {row.sent}회</div>
      </div>
      <div className="flex flex-col items-end gap-2">
        <Toggle
          checked={row.active}
          onChange={(v) => startTransition(() => void toggleAutoReply(row.id, v))}
          ariaLabel="활성"
          size="sm"
        />
        <button
          type="button"
          aria-label="삭제"
          onClick={() => {
            if (!confirm("이 캠페인을 삭제할까요?")) return;
            startTransition(() => void deleteAutoReply(row.id));
          }}
          className="grid h-7 w-7 place-items-center rounded-full text-ink-soft hover:bg-danger-soft hover:text-danger"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </li>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="mb-1 text-[12px] font-medium text-ink-soft">{label}</div>
      {children}
    </label>
  );
}
