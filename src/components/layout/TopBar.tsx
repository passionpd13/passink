"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { Bell, ListChecks, LogOut, User as UserIcon } from "lucide-react";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/cn";

type Me = {
  name: string | null;
  email: string | null;
  image: string | null;
  handle: string;
};

function initial(me: Me) {
  const src = me.name || me.email || me.handle;
  return src.slice(0, 1).toUpperCase();
}

export function TopBar({ me }: { me: Me }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    if (open) document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-white/90 px-6 backdrop-blur">
      <Link
        href="/app"
        className="flex items-center gap-1.5 text-[22px] font-bold tracking-tight text-ink"
      >
        <span>passink</span>
        <span aria-hidden className="inline-block h-1.5 w-1.5 rounded-full bg-brand" />
      </Link>

      <div className="flex items-center gap-2">
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-pill bg-bg-subtle px-3.5 py-1.5 text-[13px] font-medium text-ink-soft transition hover:bg-line"
        >
          <ListChecks className="h-4 w-4" />
          <span>할일</span>
        </button>

        <button
          type="button"
          aria-label="알림"
          className="relative grid h-9 w-9 place-items-center rounded-full text-ink-soft transition hover:bg-bg-subtle"
        >
          <Bell className="h-[18px] w-[18px]" />
        </button>

        <div ref={ref} className="relative">
          <button
            type="button"
            aria-label="프로필"
            onClick={() => setOpen((v) => !v)}
            className={cn(
              "grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-cyan-300 via-sky-400 to-indigo-500 text-[12px] font-bold text-white shadow-card transition hover:brightness-105",
              open && "ring-2 ring-brand/40"
            )}
          >
            {me.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={me.image} alt="" className="h-full w-full object-cover" />
            ) : (
              initial(me)
            )}
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-card border border-line bg-white shadow-pop">
              <div className="border-b border-line p-3">
                <div className="text-[13.5px] font-bold text-ink">
                  {me.name || me.handle}
                </div>
                <div className="truncate text-[12px] text-ink-mute">{me.email}</div>
              </div>
              <Link
                href="/app/profile-link"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 text-[13px] text-ink hover:bg-bg-subtle"
              >
                <UserIcon className="h-4 w-4 text-ink-mute" />내 프로필 링크
              </Link>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  void signOut({ callbackUrl: "/login" });
                }}
                className="flex w-full items-center gap-2 border-t border-line px-3 py-2.5 text-left text-[13px] text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" />
                로그아웃
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
