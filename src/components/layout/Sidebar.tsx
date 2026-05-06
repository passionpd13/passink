"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Link2,
  Instagram,
  Scissors,
  ShoppingCart,
  LogOut,
  Wand2
} from "lucide-react";
import { cn } from "@/lib/cn";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeKey?: "instagram" | "coupang";
  iconClass?: string;
};

type Badges = {
  instagram?: string | null;
  coupang?: string | null;
};

type Me = {
  name: string | null;
  email: string | null;
  image: string | null;
  handle: string;
};

const primary: NavItem[] = [
  { href: "/app", label: "홈", icon: Home },
  {
    href: "/app/remix",
    label: "영상 리믹스",
    icon: Wand2,
    iconClass: "text-violet-500"
  },
  { href: "/app/profile-link", label: "프로필 링크", icon: Link2 },
  {
    href: "/app/instagram",
    label: "인스타DM",
    icon: Instagram,
    badgeKey: "instagram",
    iconClass: "text-pink-500"
  },
  { href: "/app/short-url", label: "단축URL", icon: Scissors },
  {
    href: "/app/coupang",
    label: "쿠팡 파트너스",
    icon: ShoppingCart,
    badgeKey: "coupang",
    iconClass: "text-rose-500"
  }
];

const footerNav: NavItem[] = [
  { href: "/logout", label: "로그아웃", icon: LogOut, iconClass: "text-rose-500" }
];

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  if (href === "/app") return pathname === "/app";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function initial(me: Me) {
  const src = me.name || me.email || me.handle;
  return src.slice(0, 1).toLowerCase();
}

export function Sidebar({ badges = {}, me }: { badges?: Badges; me: Me }) {
  const pathname = usePathname();
  const displayName = me.name?.trim() || me.handle;

  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[240px] shrink-0 flex-col border-r border-line bg-white px-4 py-6 lg:flex">
      <div className="flex flex-col items-center gap-3 pb-6">
        <div className="grid h-20 w-20 place-items-center overflow-hidden rounded-full bg-brand-soft">
          {me.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={me.image} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="text-[28px] font-bold text-brand">{initial(me)}</span>
          )}
        </div>
        <div className="text-center">
          <div className="truncate text-[16px] font-bold text-ink">{displayName}</div>
          <div className="text-[12px] text-ink-mute">@{me.handle}</div>
        </div>
      </div>

      <nav className="flex flex-col gap-0.5">
        {primary.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          const badge = item.badgeKey ? badges[item.badgeKey] : undefined;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-btn px-3 py-2.5 text-[14px] font-medium transition",
                active
                  ? "bg-brand-soft text-brand-ink"
                  : "text-ink-soft hover:bg-bg-subtle hover:text-ink"
              )}
            >
              <Icon className={cn("h-[18px] w-[18px] shrink-0", item.iconClass ?? "")} />
              <span className="flex-1 truncate">{item.label}</span>
              {badge && (
                <span className="rounded-pill bg-line px-2 py-0.5 text-[10px] font-semibold text-ink-soft">
                  {badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-0.5 border-t border-line pt-4">
        {footerNav.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-btn px-3 py-2.5 text-[13.5px] font-medium transition",
                active
                  ? "bg-bg-subtle text-ink"
                  : "text-ink-soft hover:bg-bg-subtle hover:text-ink"
              )}
            >
              <Icon className={cn("h-[18px] w-[18px] shrink-0", item.iconClass ?? "")} />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
