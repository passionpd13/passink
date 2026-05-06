"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";

export default function LogoutPage() {
  const router = useRouter();
  useEffect(() => {
    void signOut({ redirect: false }).then(() => {
      router.replace("/login");
      router.refresh();
    });
  }, [router]);
  return (
    <div className="grid min-h-screen place-items-center text-[13px] text-ink-mute">
      로그아웃 중...
    </div>
  );
}
