"use client";

import { useState, useTransition } from "react";
import { Bell, Briefcase, Plus, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useProfileStore } from "@/lib/store/profile-store";
import { Toggle } from "@/components/ui/Toggle";
import { PROPOSAL_CATEGORIES } from "@/lib/profile-themes";
import { updateBusiness } from "@/app/app/profile-link/actions";

export function BusinessTab() {
  const draft = useProfileStore((s) => s.draft);
  const setBusiness = useProfileStore((s) => s.setBusiness);
  const [saving, startSave] = useTransition();
  const [extra, setExtra] = useState("");

  if (!draft) return null;

  const persist = () => {
    startSave(() => {
      void updateBusiness({
        proposalEnabled: draft.proposalEnabled,
        proposalPosition: draft.proposalPosition,
        proposalMessage: draft.proposalMessage,
        proposalCategories: draft.proposalCategories,
        subscriptionEnabled: draft.subscriptionEnabled
      });
    });
  };

  const toggleCategory = (c: string) => {
    const next = draft.proposalCategories.includes(c)
      ? draft.proposalCategories.filter((x) => x !== c)
      : [...draft.proposalCategories, c];
    setBusiness({ proposalCategories: next });
  };

  const addCustom = () => {
    const v = extra.trim();
    if (!v || draft.proposalCategories.includes(v)) {
      setExtra("");
      return;
    }
    setBusiness({ proposalCategories: [...draft.proposalCategories, v] });
    setExtra("");
  };

  return (
    <div className="space-y-5 pb-24">
      <section className="rounded-card border border-line bg-white p-5 shadow-card">
        <div className="mb-3 flex items-center gap-2 text-[14px] font-bold text-ink">
          <Briefcase className="h-4 w-4" />
          제휴 및 협찬 설정
        </div>

        <label className="flex items-start gap-3 py-2">
          <Toggle
            checked={draft.proposalEnabled}
            onChange={(v) => setBusiness({ proposalEnabled: v })}
          />
          <div>
            <div className="text-[13.5px] font-semibold text-ink">
              비즈니스 제안 버튼 켜기
            </div>
            <div className="text-[12px] text-ink-mute">
              프로필 방문자가 바로 비즈니스 제안을 보낼 수 있게 합니다.
            </div>
          </div>
        </label>

        <div className="mt-4 space-y-2">
          <div className="text-[12.5px] font-medium text-ink-soft">제안 버튼 위치</div>
          <div className="flex flex-wrap gap-4">
            <Radio
              label="프로필 설명 아래 (상단)"
              checked={draft.proposalPosition === "top"}
              onChange={() => setBusiness({ proposalPosition: "top" })}
            />
            <Radio
              label="링크 리스트 아래 (하단)"
              checked={draft.proposalPosition === "bottom"}
              onChange={() => setBusiness({ proposalPosition: "bottom" })}
            />
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-1.5 text-[12.5px] font-medium text-ink-soft">안내 메시지</div>
          <textarea
            rows={3}
            value={draft.proposalMessage}
            onChange={(e) => setBusiness({ proposalMessage: e.target.value })}
            placeholder={"제안 폼 상단에 노출할 안내 메시지를 적어주세요.\n예) 안녕하세요, 멋진 협업 제안을 기다립니다!"}
            className="w-full resize-none rounded-btn border border-line bg-bg-subtle px-3 py-2.5 text-[13.5px] outline-none focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
          />
        </div>

        <div className="mt-4">
          <div className="mb-1.5 text-[12.5px] font-medium text-ink-soft">
            진행하고 싶은 협찬 분야 (자유입력 + 선택)
          </div>
          <div className="flex flex-wrap gap-2">
            {PROPOSAL_CATEGORIES.map((c) => {
              const on = draft.proposalCategories.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCategory(c)}
                  className={cn(
                    "rounded-pill px-3 py-1 text-[12.5px] transition",
                    on
                      ? "bg-ink text-white"
                      : "bg-bg-subtle text-ink-soft hover:bg-line"
                  )}
                >
                  {c}
                </button>
              );
            })}
            {draft.proposalCategories
              .filter((c) => !PROPOSAL_CATEGORIES.includes(c))
              .map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCategory(c)}
                  className="inline-flex items-center gap-1 rounded-pill bg-brand px-3 py-1 text-[12.5px] text-white"
                >
                  {c}
                  <X className="h-3 w-3" />
                </button>
              ))}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <input
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustom();
                }
              }}
              placeholder="직접 입력하거나 위 태그를 눌러 추가하세요 (예: 색조 화장품, 1박2일 펜션)"
              className="flex-1 rounded-btn border border-line bg-bg-subtle px-3 py-2 text-[12.5px] outline-none focus:border-brand focus:bg-white"
            />
            <button
              type="button"
              onClick={addCustom}
              className="grid h-9 w-9 place-items-center rounded-btn bg-ink text-white"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-card border border-line bg-white p-5 shadow-card">
        <div className="mb-3 flex items-center gap-2 text-[14px] font-bold text-ink">
          <Bell className="h-4 w-4" />
          공지 알림 신청받기
        </div>
        <label className="flex items-start gap-3 py-2">
          <Toggle
            checked={draft.subscriptionEnabled}
            onChange={(v) => setBusiness({ subscriptionEnabled: v })}
          />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[13.5px] font-semibold text-ink">
                알림 신청(구독) 켜기
              </span>
              <span className="inline-flex items-center gap-1 rounded-pill bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-700">
                <Sparkles className="h-2.5 w-2.5" />
                VIP 웨이팅 CRM
              </span>
            </div>
            <div className="mt-1 text-[12px] text-ink-mute">
              프로필 상단에 종 모양(🔔) 아이콘을 표시하여, 다음 이벤트나 공동구매를
              기다리는 방문자의 연락처를 손쉽게 수집할 수 있습니다.
            </div>
          </div>
        </label>
      </section>

      <div className="sticky bottom-0 -mx-8 border-t border-line bg-white/95 px-8 py-4 backdrop-blur">
        <button
          type="button"
          onClick={persist}
          disabled={saving}
          className="w-full rounded-btn bg-brand py-3.5 text-[14.5px] font-bold text-white transition hover:bg-brand-hover disabled:opacity-60"
        >
          {saving ? "저장 중..." : "변경사항 저장"}
        </button>
      </div>
    </div>
  );
}

function Radio({
  label,
  checked,
  onChange
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[13px] text-ink">
      <span
        onClick={onChange}
        className={cn(
          "grid h-4 w-4 place-items-center rounded-full border-2 transition",
          checked ? "border-brand bg-white" : "border-line bg-white"
        )}
      >
        {checked && <span className="h-2 w-2 rounded-full bg-brand" />}
      </span>
      <span onClick={onChange}>{label}</span>
    </label>
  );
}
