import Link from "next/link";
import { Instagram, Link2, ShoppingCart } from "lucide-react";

function CardShell({
  title,
  iconSlot,
  children
}: {
  title: string;
  iconSlot: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-card border border-line bg-white p-5 shadow-card">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-[15px] font-semibold text-ink">{title}</h3>
        {iconSlot}
      </div>
      {children}
    </section>
  );
}

export function ProfileLinkCard() {
  return (
    <CardShell
      title="프로필 링크"
      iconSlot={
        <div className="grid h-8 w-8 place-items-center rounded-full bg-brand-soft">
          <Link2 className="h-4 w-4 -rotate-45 text-brand" />
        </div>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-[12px] text-ink-mute">
            오늘 방문자
            <span className="rounded-pill bg-bg-subtle px-1.5 py-0.5 text-[10px] font-medium text-ink-soft">
              전체합산
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-[28px] font-bold text-brand">0</span>
            <span className="text-[12px] text-ink-mute">명</span>
          </div>
        </div>
        <div>
          <div className="text-[12px] text-ink-mute">전체 받은 제안</div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-[28px] font-bold text-ink">0</span>
            <span className="text-[12px] text-ink-mute">건</span>
          </div>
        </div>
      </div>
    </CardShell>
  );
}

export function InstagramCard() {
  return (
    <CardShell
      title="인스타 DM 발송"
      iconSlot={
        <div className="ig-gradient grid h-8 w-8 place-items-center rounded-lg text-white">
          <Instagram className="h-4 w-4" />
        </div>
      }
    >
      <p className="py-3 text-center text-[13px] text-ink-mute">
        인스타그램이 연동되지 않았습니다
      </p>
      <Link
        href="/app/instagram"
        className="block w-full rounded-btn bg-brand py-2.5 text-center text-[13.5px] font-semibold text-white transition hover:bg-brand-hover"
      >
        인스타그램 연동하기
      </Link>
    </CardShell>
  );
}

export function CoupangCard() {
  return (
    <CardShell
      title="쿠팡 파트너스"
      iconSlot={
        <div className="grid h-8 w-8 place-items-center rounded-full bg-danger-soft">
          <ShoppingCart className="h-4 w-4 text-danger" />
        </div>
      }
    >
      <p className="py-3 text-center text-[13px] text-ink-mute">
        파트너스가 연동되지 않았습니다
      </p>
      <Link
        href="/app/coupang"
        className="block w-full rounded-btn bg-danger py-2.5 text-center text-[13.5px] font-semibold text-white transition hover:bg-danger-hover"
      >
        쿠팡 연동하기
      </Link>
    </CardShell>
  );
}
