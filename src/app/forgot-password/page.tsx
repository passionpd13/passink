import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-soft px-4 py-12">
      <div className="w-full max-w-[420px] rounded-card border border-line bg-white p-8 text-center shadow-card">
        <h1 className="text-[18px] font-bold text-ink">비밀번호 재설정</h1>
        <p className="mt-2 text-[13px] text-ink-soft">
          비밀번호 재설정 메일 발송 기능은 곧 만나요. 지금은 직접 다시 가입해 주세요.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-block rounded-btn bg-brand px-4 py-2.5 text-[13px] font-semibold text-white"
        >
          로그인으로 돌아가기
        </Link>
      </div>
    </div>
  );
}
