"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Link2 } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error ?? "회원가입에 실패했습니다.");
        return;
      }
      const signed = await signIn("credentials", {
        email,
        password,
        redirect: false
      });
      if (signed?.error) {
        setError("로그인에 실패했습니다. 로그인 페이지에서 다시 시도해 주세요.");
        return;
      }
      router.replace("/app");
      router.refresh();
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-soft px-4 py-12">
      <div className="w-full max-w-[420px]">
        <Link href="/" className="flex items-center justify-center gap-1.5 pb-8">
          <span className="text-[24px] font-bold tracking-tight text-ink">passink</span>
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-brand" />
        </Link>

        <div className="rounded-card border border-line bg-white p-8 shadow-card">
          <h1 className="text-[20px] font-bold text-ink">계정 만들기</h1>
          <p className="mt-1 text-[13px] text-ink-soft">
            몇 초면 시작할 수 있어요.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <Field label="이름 (선택)">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="열정피디"
                className="w-full rounded-btn border border-line bg-bg-subtle px-3 py-2.5 text-[14px] outline-none focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
              />
            </Field>

            <Field label="이메일">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-btn border border-line bg-bg-subtle px-3 py-2.5 text-[14px] outline-none focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
              />
            </Field>

            <Field label="비밀번호 (6자 이상)">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-btn border border-line bg-bg-subtle px-3 py-2.5 text-[14px] outline-none focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
              />
            </Field>

            {error && (
              <p className="rounded-btn bg-danger-soft px-3 py-2 text-[12.5px] text-danger">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-btn bg-brand py-3 text-[14px] font-bold text-white transition hover:bg-brand-hover disabled:opacity-60"
            >
              {pending ? "가입 중..." : "가입하고 시작하기"}
            </button>
          </form>

          <p className="mt-6 text-center text-[13px] text-ink-soft">
            이미 계정이 있으신가요?{" "}
            <Link href="/login" className="font-bold text-brand hover:underline">
              로그인
            </Link>
          </p>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-[11.5px] text-ink-mute">
          <Link2 className="h-3 w-3 -rotate-45 text-brand" />
          열정으로 잇는 링크
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="mb-1.5 text-[12.5px] font-medium text-ink">{label}</div>
      {children}
    </label>
  );
}
