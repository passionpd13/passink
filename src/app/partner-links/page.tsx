"use client";

import { useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Link2, Copy, Check, MousePointerClick, ShoppingBag, CircleDollarSign } from "lucide-react";
import { formatCount } from "@/lib/format";

type LinkRow = {
  id: string;
  product: string;
  originalUrl: string;
  shortUrl: string;
  clicks: number;
  conversions: number;
  revenue: number;
};

const ROWS: LinkRow[] = [
  { id: "1", product: "무선 선풍기 · 출근용", originalUrl: "https://www.coupang.com/.../items/123", shortUrl: "cpng.kr/a/FX2k9", clicks: 1842, conversions: 41, revenue: 216_400 },
  { id: "2", product: "무선 선풍기 · 캠핑 특화", originalUrl: "https://www.coupang.com/.../items/456", shortUrl: "cpng.kr/a/MQ8v3", clicks: 930, conversions: 22, revenue: 125_800 },
  { id: "3", product: "목걸이형 선풍기", originalUrl: "https://www.coupang.com/.../items/789", shortUrl: "cpng.kr/a/BN4c1", clicks: 512, conversions: 9, revenue: 48_600 }
];

export default function PartnerLinksPage() {
  const [copied, setCopied] = useState<string | null>(null);
  const [generator, setGenerator] = useState("");

  const total = ROWS.reduce(
    (acc, r) => ({ clicks: acc.clicks + r.clicks, conv: acc.conv + r.conversions, rev: acc.rev + r.revenue }),
    { clicks: 0, conv: 0, rev: 0 }
  );

  function copy(s: string) {
    navigator.clipboard.writeText(s);
    setCopied(s);
    setTimeout(() => setCopied(null), 1500);
  }

  return (
    <div className="mx-auto w-full max-w-[1180px] px-8 py-10">
      <PageHeader
        title="파트너스 링크"
        subtitle="쿠팡 파트너스 URL을 단축하고 릴스별 성과를 추적합니다"
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard icon={MousePointerClick} label="총 클릭" value={formatCount(total.clicks)} />
        <KpiCard icon={ShoppingBag} label="전환" value={`${total.conv}건`} />
        <KpiCard icon={CircleDollarSign} label="예상 정산액" value={`₩${total.rev.toLocaleString()}`} />
      </div>

      <div className="mb-6 rounded-card border border-line bg-bg-card p-5 shadow-card">
        <h3 className="mb-3 text-[13px] font-semibold text-ink-soft">새 파트너스 링크 생성</h3>
        <div className="flex gap-2">
          <div className="flex h-11 flex-1 items-center gap-2 rounded-btn border border-line bg-bg-soft px-4">
            <Link2 className="h-4 w-4 text-ink-mute" />
            <input
              value={generator}
              onChange={(e) => setGenerator(e.target.value)}
              placeholder="쿠팡 파트너스 원본 URL 붙여넣기"
              className="flex-1 bg-transparent text-[14px] focus:outline-none"
            />
          </div>
          <Button variant="dark">단축 + UTM 붙이기</Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-card border border-line bg-bg-card shadow-card">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-line bg-bg-soft text-left text-[11px] uppercase tracking-wider text-ink-mute">
              <th className="px-4 py-3 font-semibold">제품</th>
              <th className="px-4 py-3 font-semibold">단축 URL</th>
              <th className="px-4 py-3 text-right font-semibold">클릭</th>
              <th className="px-4 py-3 text-right font-semibold">전환</th>
              <th className="px-4 py-3 text-right font-semibold">정산</th>
              <th className="px-4 py-3 font-semibold"></th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.id} className="border-b border-line last:border-0">
                <td className="px-4 py-3 font-medium">{r.product}</td>
                <td className="px-4 py-3 font-mono text-[12px] text-ink-soft">{r.shortUrl}</td>
                <td className="px-4 py-3 text-right tabular-nums">{formatCount(r.clicks)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{r.conversions}</td>
                <td className="px-4 py-3 text-right tabular-nums font-semibold">
                  ₩{r.revenue.toLocaleString()}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => copy(r.shortUrl)}
                    className="rounded-btn p-2 text-ink-mute hover:bg-bg-soft hover:text-ink"
                  >
                    {copied === r.shortUrl ? <Check className="h-4 w-4 text-brand" /> : <Copy className="h-4 w-4" />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function KpiCard({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="rounded-card border border-line bg-bg-card p-5 shadow-card">
      <Icon className="h-4 w-4 text-ink-mute" />
      <div className="mt-3 text-[22px] font-bold tracking-tight">{value}</div>
      <div className="mt-0.5 text-[12px] text-ink-mute">{label}</div>
    </div>
  );
}
