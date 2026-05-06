import { PageHeader } from "@/components/ui/PageHeader";
import { Tag } from "@/components/ui/Chip";
import { TrendingUp, Eye, MousePointerClick, CircleDollarSign } from "lucide-react";

const WEEKLY = [32, 45, 58, 41, 72, 96, 128];
const DAYS = ["월", "화", "수", "목", "금", "토", "일"];

const TOP_REELS = [
  { title: "출근길 480g 선풍기", views: 128_400, clicks: 2304, revenue: 216_400, hook: "숫자형" },
  { title: "이 선풍기 하나로 여름 끝", views: 89_200, clicks: 1402, revenue: 125_800, hook: "단언형" },
  { title: "5만원 이하 TOP 3", views: 62_700, clicks: 884, revenue: 48_600, hook: "리스트형" }
];

export default function AnalyticsPage() {
  const max = Math.max(...WEEKLY);

  return (
    <div className="mx-auto w-full max-w-[1180px] px-8 py-10">
      <PageHeader
        title="성과 분석"
        subtitle="릴스별 조회·클릭·전환·정산을 한눈에"
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi icon={Eye} label="주간 조회수" value="472K" delta="+23%" />
        <Kpi icon={MousePointerClick} label="쿠팡 클릭" value="3,284" delta="+8%" />
        <Kpi icon={TrendingUp} label="평균 CTR" value="4.2%" delta="+0.6%p" />
        <Kpi icon={CircleDollarSign} label="정산 예상" value="₩390,800" delta="+12%" />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="rounded-card border border-line bg-bg-card p-5 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-[15px] font-semibold">주간 조회수</h3>
            <span className="text-[11px] text-ink-mute">최근 7일</span>
          </div>
          <div className="flex h-56 items-end gap-4">
            {WEEKLY.map((v, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className="w-full rounded-t-md bg-brand/80"
                  style={{ height: `${(v / max) * 100}%` }}
                />
                <div className="text-[11px] text-ink-mute">{DAYS[i]}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-card border border-line bg-bg-card p-5 shadow-card">
          <h3 className="mb-3 text-[15px] font-semibold">훅 타입 성과</h3>
          <div className="space-y-3">
            {[
              { label: "숫자형", v: 82 },
              { label: "질문형", v: 61 },
              { label: "단언형", v: 54 },
              { label: "충격형", v: 38 }
            ].map((r) => (
              <div key={r.label}>
                <div className="mb-1 flex justify-between text-[12px]">
                  <span className="font-medium">{r.label}</span>
                  <span className="text-ink-mute">평균 {r.v}K</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-bg-soft">
                  <div className="h-full rounded-full bg-ink" style={{ width: `${r.v}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-card border border-line bg-bg-card shadow-card">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h3 className="text-[15px] font-semibold">TOP 릴스</h3>
          <span className="text-[11px] text-ink-mute">정산액 기준</span>
        </div>
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-line bg-bg-soft text-left text-[11px] uppercase tracking-wider text-ink-mute">
              <th className="px-5 py-3 font-semibold">제목</th>
              <th className="px-5 py-3 font-semibold">훅 타입</th>
              <th className="px-5 py-3 text-right font-semibold">조회</th>
              <th className="px-5 py-3 text-right font-semibold">클릭</th>
              <th className="px-5 py-3 text-right font-semibold">정산</th>
            </tr>
          </thead>
          <tbody>
            {TOP_REELS.map((r, i) => (
              <tr key={i} className="border-b border-line last:border-0">
                <td className="px-5 py-3 font-medium">{r.title}</td>
                <td className="px-5 py-3"><Tag>{r.hook}</Tag></td>
                <td className="px-5 py-3 text-right tabular-nums">{r.views.toLocaleString()}</td>
                <td className="px-5 py-3 text-right tabular-nums">{r.clicks.toLocaleString()}</td>
                <td className="px-5 py-3 text-right tabular-nums font-semibold">
                  ₩{r.revenue.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Kpi({ icon: Icon, label, value, delta }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; delta: string }) {
  return (
    <div className="rounded-card border border-line bg-bg-card p-5 shadow-card">
      <div className="flex items-center justify-between">
        <Icon className="h-4 w-4 text-ink-mute" />
        <span className="text-[11px] font-semibold text-brand">{delta}</span>
      </div>
      <div className="mt-3 text-[22px] font-bold tracking-tight">{value}</div>
      <div className="mt-0.5 text-[12px] text-ink-mute">{label}</div>
    </div>
  );
}
