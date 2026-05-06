"use client";

import { useTransition, useRef } from "react";
import { Camera, Instagram, Music2, Twitter, Youtube, User } from "lucide-react";
import { useProfileStore } from "@/lib/store/profile-store";
import { Toggle } from "@/components/ui/Toggle";
import { updateProfileBasic } from "@/app/app/profile-link/actions";
import { compressImage } from "@/lib/client/image";

export function BasicInfoTab() {
  const draft = useProfileStore((s) => s.draft);
  const setBasic = useProfileStore((s) => s.setBasic);
  const setSocial = useProfileStore((s) => s.setSocial);
  const [saving, startSave] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  if (!draft) return null;

  const persist = () => {
    startSave(() => {
      void updateProfileBasic({
        displayName: draft.displayName,
        title: draft.title,
        bio: draft.bio,
        avatarUrl: draft.avatarUrl,
        isPublic: draft.isPublic,
        allowSearch: draft.allowSearch,
        marqueeText: draft.marqueeText,
        marqueeUrl: draft.marqueeUrl,
        socials: draft.socials as Record<string, string>
      });
    });
  };

  const onPickFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    // Avatars: square thumbnail is plenty. Compress hard to avoid bloating profile JSON.
    const url = await compressImage(f, { maxDim: 512, quality: 0.85 });
    setBasic({ avatarUrl: url });
    persist();
  };

  return (
    <div className="space-y-5 pb-24">
      <Card title="프로필 이미지">
        <div className="flex items-center gap-4">
          <div className="grid h-20 w-20 place-items-center overflow-hidden rounded-full border border-line bg-bg-subtle">
            {draft.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={draft.avatarUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <User className="h-7 w-7 text-ink-mute" />
            )}
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-btn border border-line bg-white px-3 py-2 text-[13px] font-medium text-ink hover:bg-bg-subtle"
            >
              <Camera className="h-4 w-4" />
              사진 변경
            </button>
            {draft.avatarUrl && (
              <button
                type="button"
                onClick={() => {
                  setBasic({ avatarUrl: null });
                  persist();
                }}
                className="text-[12px] text-ink-mute hover:text-ink"
              >
                사진 제거
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={onPickFile}
            />
          </div>
        </div>
      </Card>

      <Card title="기본 정보">
        <Field label="프로필 타이틀">
          <input
            value={draft.title}
            onChange={(e) => setBasic({ title: e.target.value })}
            onBlur={persist}
            placeholder="예: 열정피디"
            className="w-full rounded-btn border border-line bg-bg-subtle px-3 py-2.5 text-[14px] outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
          />
        </Field>
        <Field label="소개 문구">
          <textarea
            rows={3}
            value={draft.bio}
            onChange={(e) => setBasic({ bio: e.target.value })}
            onBlur={persist}
            placeholder="간단한 소개를 입력하세요"
            className="w-full resize-none rounded-btn border border-line bg-bg-subtle px-3 py-2.5 text-[14px] outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
          />
        </Field>

        <div className="flex items-center gap-6 pt-2">
          <ToggleField
            label="프로필 공개"
            checked={draft.isPublic}
            onChange={(v) => {
              setBasic({ isPublic: v });
              persist();
            }}
          />
          <ToggleField
            label="링크 검색 허용"
            checked={draft.allowSearch}
            onChange={(v) => {
              setBasic({ allowSearch: v });
              persist();
            }}
          />
        </div>
      </Card>

      <Card title="상단 띠배너 공지">
        <p className="-mt-2 mb-3 text-[12.5px] text-ink-mute">
          프로필 최상단에 흐르는 애니메이션 공지사항(Marquee)을 표시합니다.
        </p>
        <Field label="공지 내용">
          <input
            value={draft.marqueeText}
            onChange={(e) => setBasic({ marqueeText: e.target.value })}
            onBlur={persist}
            placeholder="예: ✨ 쿠팡 파트너스 활동의 일환으로 일정액의 수수료를 제공받습니다 ✨"
            className="w-full rounded-btn border border-line bg-bg-subtle px-3 py-2.5 text-[13.5px] outline-none focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
          />
          <p className="mt-1 text-[11.5px] text-ink-mute">
            내용을 비워두면 띠배너가 표시되지 않습니다.
          </p>
        </Field>
        <Field label="클릭 시 이동할 링크 (선택)">
          <input
            value={draft.marqueeUrl}
            onChange={(e) => setBasic({ marqueeUrl: e.target.value })}
            onBlur={persist}
            placeholder="https://"
            className="w-full rounded-btn border border-line bg-bg-subtle px-3 py-2.5 text-[13.5px] outline-none focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
          />
        </Field>
      </Card>

      <Card title="소셜 미디어 (SNS) 링크">
        <p className="-mt-2 mb-3 text-[12.5px] text-ink-mute">
          프로필 방문자가 바로 접속할 수 있는 공식 채널 링크를 입력하세요.
        </p>
        <SocialField
          icon={<Instagram className="h-4 w-4 text-pink-500" />}
          label="인스타그램"
          value={draft.socials.instagram ?? ""}
          onChange={(v) => setSocial("instagram", v)}
          onBlur={persist}
        />
        <SocialField
          icon={<Youtube className="h-4 w-4 text-rose-500" />}
          label="유튜브"
          value={draft.socials.youtube ?? ""}
          onChange={(v) => setSocial("youtube", v)}
          onBlur={persist}
        />
        <SocialField
          icon={<Music2 className="h-4 w-4 text-ink" />}
          label="틱톡"
          value={draft.socials.tiktok ?? ""}
          onChange={(v) => setSocial("tiktok", v)}
          onBlur={persist}
        />
        <SocialField
          icon={<Twitter className="h-4 w-4 text-sky-500" />}
          label="X (Twitter)"
          value={draft.socials.x ?? ""}
          onChange={(v) => setSocial("x", v)}
          onBlur={persist}
        />
      </Card>

      <div className="sticky bottom-0 -mx-8 border-t border-line bg-white/95 px-8 py-4 backdrop-blur">
        <button
          type="button"
          onClick={persist}
          disabled={saving}
          className="w-full rounded-btn bg-brand py-3.5 text-[14.5px] font-bold text-white transition hover:bg-brand-hover disabled:opacity-60"
        >
          {saving ? "저장 중..." : "저장하기"}
        </button>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-card border border-line bg-white p-5 shadow-card">
      <div className="mb-3 text-[14px] font-bold text-ink">{title}</div>
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="mb-3 block last:mb-0">
      <div className="mb-1.5 text-[12.5px] font-medium text-ink-soft">{label}</div>
      {children}
    </label>
  );
}

function ToggleField({
  label,
  checked,
  onChange
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2.5">
      <Toggle checked={checked} onChange={onChange} ariaLabel={label} />
      <span className="text-[13.5px] font-medium text-ink">{label}</span>
    </label>
  );
}

function SocialField({
  icon,
  label,
  value,
  onChange,
  onBlur
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  onChange: (v: string) => void;
  onBlur: () => void;
}) {
  return (
    <div className="mb-2 flex items-center gap-2 rounded-btn border border-line bg-white px-3 py-2 transition focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
      <span className="grid h-7 w-7 place-items-center rounded-md bg-bg-subtle">{icon}</span>
      <span className="w-16 shrink-0 text-[12px] text-ink-mute">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder="https://"
        className="flex-1 bg-transparent text-[13.5px] outline-none"
      />
    </div>
  );
}
