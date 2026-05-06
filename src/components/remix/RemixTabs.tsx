"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Mic2, Search, Settings, Wand2 } from "lucide-react";
import { cn } from "@/lib/cn";

const ITEMS = [
  { href: "/app/remix", label: "홈", icon: Home, exact: true },
  { href: "/app/remix/find", label: "영상찾기", icon: Search },
  { href: "/app/remix/voices", label: "성우 관리", icon: Mic2 },
  { href: "/app/remix/settings", label: "설정", icon: Settings }
];

export function RemixTabs() {
  const pathname = usePathname();
  const isActive = (href: string, exact?: boolean) => {
    if (!pathname) return false;
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="flex items-center justify-between border-b border-line">
      <Link
        href="/app/remix"
        className="inline-flex items-center gap-1.5 px-1 py-3 text-[14px] font-bold text-violet-600"
      >
        <Wand2 className="h-4 w-4" />
        Passink Remix
      </Link>
      <nav className="flex items-center gap-1">
        {ITEMS.map((it) => {
          const active = isActive(it.href, it.exact);
          const Icon = it.icon;
          return (
            <Link
              key={it.href}
              href={it.href}
              className={cn(
                "relative -mb-px inline-flex items-center gap-1.5 px-3 py-3 text-[13.5px] transition",
                active
                  ? "font-semibold text-ink"
                  : "font-medium text-ink-mute hover:text-ink"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {it.label}
              {active && (
                <span className="absolute inset-x-3 -bottom-px h-0.5 bg-ink" />
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
