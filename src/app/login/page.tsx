"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Link2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params?.get("from") || "/app";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false
      });
      if (res?.error) {
        setError("이메일 또는 비밀번호가 올바르지 않습니다.");
        return;
      }
      router.replace(callbackUrl);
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
          <h1 className="text-[20px] font-bold text-ink">로그인</h1>
          <p className="mt-1 text-[13px] text-ink-soft">
            크리에이터 워크스페이스에 오신 걸 환영합니다.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <Field label="이메일">
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-btn border border-line bg-bg-subtle px-3 py-2.5 text-[14px] outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
              />
            </Field>

            <Field label="비밀번호">
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-btn border border-line bg-bg-subtle px-3 py-2.5 text-[14px] outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
              />
            </Field>

            <div className="flex items-center justify-between text-[12.5px]">
              <label className="flex cursor-pointer items-center gap-1.5 text-ink-soft">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-3.5 w-3.5 accent-brand"
                />
                Remember me
              </label>
              <Link
                href="/forgot-password"
                className="font-medium text-brand hover:underline"
              >
                Forgot your password?
              </Link>
            </div>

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
              {pending ? "로그인 중..." : "로그인"}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-[11px] uppercase tracking-wider text-ink-mute">
            <span className="h-px flex-1 bg-line" />
            or
            <span className="h-px flex-1 bg-line" />
          </div>

          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl })}
            className="flex w-full items-center justify-center gap-2 rounded-btn border border-line bg-white py-2.5 text-[13.5px] font-semibold text-ink transition hover:bg-bg-subtle"
          >
            <GoogleG />
            Continue with Google
          </button>

          <p className="mt-6 text-center text-[13px] text-ink-soft">
            아직 계정이 없으신가요?{" "}
            <Link href="/register" className="font-bold text-brand hover:underline">
              Register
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

function GoogleG() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 18 18" aria-hidden>
      <path d="M17.64 9.2c0-.64-.06-1.25-.17-1.84H9v3.49h4.84a4.14 4.14 0 0 1-1.79 2.71v2.26h2.9c1.7-1.56 2.69-3.87 2.69-6.62z" fill="#4285F4" />
      <path d="M9 18c2.43 0 4.47-.81 5.96-2.18l-2.9-2.26c-.8.54-1.83.86-3.06.86-2.35 0-4.34-1.59-5.05-3.72H.95v2.34A9 9 0 0 0 9 18z" fill="#34A853" />
      <path d="M3.95 10.7A5.4 5.4 0 0 1 3.66 9c0-.59.1-1.16.29-1.7V4.96H.95A9 9 0 0 0 0 9c0 1.45.35 2.83.95 4.04l3-2.34z" fill="#FBBC05" />
      <path d="M9 3.58c1.32 0 2.51.46 3.44 1.35l2.58-2.58A9 9 0 0 0 9 0C5.48 0 2.43 2.02.95 4.96l3 2.34C4.66 5.17 6.65 3.58 9 3.58z" fill="#EA4335" />
    </svg>
  );
}
