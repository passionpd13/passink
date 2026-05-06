import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Passink — 열정으로 잇는 링크",
  description:
    "프로필 링크 · 인스타DM · 단축URL · 쿠팡 파트너스를 한 곳에서. 크리에이터를 위한 올인원 워크스페이스, Passink."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-bg text-ink">{children}</body>
    </html>
  );
}
