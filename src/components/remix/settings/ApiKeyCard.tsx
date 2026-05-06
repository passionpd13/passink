"use client";

import { useState, useTransition } from "react";
import { Check, Edit3, ExternalLink, Eye, EyeOff, Loader2, Trash2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { deleteApiKey, saveApiKey, testApiKey } from "@/app/app/remix/settings/actions";

type Provider = "gemini" | "supertone";

type Props = {
  provider: Provider;
  title: string;
  description: string;
  helpHref: string;
  helpLabel: string;
  configured: boolean;
  source: "user" | "env" | "none";
  masked?: string;
  placeholder: string;
};

export function ApiKeyCard(props: Props) {
  const { provider, configured, source, masked } = props;

  const [editing, setEditing] = useState(!configured);
  const [value, setValue] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [okMsg, setOkMsg] = useState<string | null>(null);
  const [saving, startSave] = useTransition();
  const [removing, startRemove] = useTransition();
  const [testing, startTest] = useTransition();

  const submit = () => {
    setError(null);
    setOkMsg(null);
    startSave(async () => {
      const res = await saveApiKey(provider, value);
      if (!res.ok) setError(res.error);
      else {
        setEditing(false);
        setValue("");
        setOkMsg("저장됨");
      }
    });
  };

  const remove = () => {
    if (!confirm("저장된 키를 삭제할까요?")) return;
    startRemove(async () => {
      await deleteApiKey(provider);
      setEditing(true);
      setOkMsg(null);
      setError(null);
    });
  };

  const test = () => {
    setError(null);
    setOkMsg(null);
    startTest(async () => {
      const res = await testApiKey(provider);
      if (res.ok) setOkMsg("연결 정상");
      else setError(formatError(res.error));
    });
  };

  return (
    <section className="rounded-card border border-line bg-white p-5 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-[14px] font-bold text-ink">{props.title}</h3>
            <StatusBadge configured={configured} source={source} />
          </div>
          <p className="mt-1 text-[12.5px] text-ink-mute">{props.description}</p>
          <a
            href={props.helpHref}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-flex items-center gap-1 text-[11.5px] font-semibold text-violet-600 hover:underline"
          >
            {props.helpLabel}
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {!editing && configured ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-btn border border-line bg-bg-subtle px-3 py-2">
          <span className="font-mono text-[12.5px] text-ink-soft">
            {source === "user" ? masked : "env에서 사용 중"}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={test}
              disabled={testing}
              className="inline-flex items-center gap-1 rounded-pill bg-white px-2.5 py-1 text-[11.5px] font-semibold text-ink-soft shadow-sm hover:bg-line"
            >
              {testing ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
              {testing ? "확인 중..." : "연결 테스트"}
            </button>
            {source === "user" && (
              <>
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="inline-flex items-center gap-1 rounded-pill bg-white px-2.5 py-1 text-[11.5px] font-semibold text-ink-soft shadow-sm hover:bg-line"
                >
                  <Edit3 className="h-3 w-3" />
                  변경
                </button>
                <button
                  type="button"
                  onClick={remove}
                  disabled={removing}
                  aria-label="삭제"
                  className="grid h-7 w-7 place-items-center rounded-full text-ink-soft hover:bg-danger-soft hover:text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <input
              type={show ? "text" : "password"}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              placeholder={props.placeholder}
              className="w-full rounded-btn border border-line bg-bg-subtle px-3 py-2.5 pr-9 text-[13px] outline-none transition focus:border-violet-300 focus:bg-white focus:ring-2 focus:ring-violet-200"
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded text-ink-mute hover:bg-bg-subtle"
              aria-label={show ? "숨기기" : "보이기"}
            >
              {show ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>
          <button
            type="button"
            onClick={submit}
            disabled={saving || !value.trim()}
            className="inline-flex items-center gap-1 rounded-btn bg-violet-600 px-4 py-2 text-[12.5px] font-bold text-white transition hover:bg-violet-700 disabled:opacity-60"
          >
            {saving ? "저장 중..." : "저장"}
          </button>
          {configured && (
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setValue("");
                setError(null);
              }}
              className="rounded-btn px-3 text-[12.5px] text-ink-soft hover:bg-bg-subtle"
            >
              취소
            </button>
          )}
        </div>
      )}

      {error && (
        <div className="mt-2 flex items-start gap-1.5 text-[11.5px] text-danger">
          <X className="mt-0.5 h-3 w-3 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {okMsg && (
        <div className="mt-2 flex items-center gap-1.5 text-[11.5px] text-success">
          <Check className="h-3 w-3" />
          {okMsg}
        </div>
      )}
    </section>
  );
}

function StatusBadge({ configured, source }: { configured: boolean; source: "user" | "env" | "none" }) {
  if (!configured) {
    return (
      <span className="rounded-pill bg-bg-subtle px-2 py-0.5 text-[10px] font-bold text-ink-soft">
        미설정
      </span>
    );
  }
  return (
    <span
      className={cn(
        "rounded-pill px-2 py-0.5 text-[10px] font-bold",
        source === "user" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
      )}
    >
      {source === "user" ? "연동됨" : "ENV에서 사용"}
    </span>
  );
}

function formatError(msg: string) {
  if (msg.startsWith("HTTP_401") || msg.startsWith("HTTP_403"))
    return "키가 거부됐습니다. 키 값을 다시 확인해 주세요.";
  if (msg.startsWith("HTTP_429")) return "호출 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.";
  if (msg === "EMPTY_KEY") return "키가 비어 있습니다.";
  return msg;
}
