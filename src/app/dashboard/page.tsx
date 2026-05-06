import { PageHeader } from "@/components/ui/PageHeader";
import { Tag } from "@/components/ui/Chip";
import { Button } from "@/components/ui/Button";
import { TrendingUp, Eye, MousePointerClick, CircleDollarSign, ArrowUpRight, Link2, FileText, Film } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCount } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [productCount, refCount, channelCount] = await Promise.all([
    prisma.product.count(),
    prisma.reference.count(),
    prisma.channel.count({ where: { isFavorite: true } })
  ]);

  const latestRefs = await prisma.reference.findMany({
    take: 5,
    orderBy: { savedAt: "desc" },
    include: { channel: true }
  });

  const stats = [
    { label: "이번 주 릴스 조회수", value: "128K", delta: "+23%", icon: Eye },
    { label: "쿠팡 링크 클릭", value: "2,340", delta: "+8%", icon: MousePointerClick },
    { label: "예상 정산액", value: "₩412,900", delta: "+12%", icon: CircleDollarSign },
    { label: "트렌드 상승", value: "#무선선풍기", delta: "HOT", icon: TrendingUp }
  ];

  return (
    <div className="mx-auto w-full max-w-[1180px] px-8 py-10">
      <PageHeader
        title="대시보드"
        subtitle={
          <>
            제품 <b className="text-ink">{productCount}</b> · 레퍼런스{" "}
            <b className="text-ink">{refCount}</b> · 즐겨찾기 채널{" "}
            <b className="text-ink">{channelCount}</b>
          </>
        }
      />

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-card border border-line bg-bg-card p-5 shadow-card">
              <div className="flex items-center justify-between">
                <Icon className="h-4 w-4 text-ink-mute" />
                <span className="text-[11px] font-semibold text-brand">{s.delta}</span>
              </div>
              <div className="mt-4 text-[22px] font-bold tracking-tight">{s.value}</div>
              <div className="mt-1 text-[12px] text-ink-mute">{s.label}</div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-card border border-line bg-bg-card p-5 shadow-card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-[15px] font-semibold">최근 수집된 레퍼런스</h3>
            <a href="/references" className="flex items-center gap-1 text-[12px] text-ink-soft hover:text-ink">
              전체 <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
          <div className="divide-y divide-line">
            {latestRefs.map((r) => (
              <div key={r.id} className="flex items-center gap-3 py-3">
                <div
                  className="h-10 w-10 shrink-0 rounded-btn"
                  style={{ background: r.thumbnailColor }}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-semibold">
                    @{r.channel?.handle ?? "unknown"}
                  </div>
                  <div className="truncate text-[11px] text-ink-mute">
                    {r.platform.toUpperCase()} · 조회수 {formatCount(r.views)}
                  </div>
                </div>
                <Tag>{r.aiTags.replace(/[\[\]"]/g, "").split(",")[0]}</Tag>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-card border border-line bg-bg-card p-5 shadow-card">
            <h3 className="mb-3 text-[15px] font-semibold">빠른 시작</h3>
            <div className="space-y-2">
              <a href="/references" className="flex items-center gap-3 rounded-btn border border-line bg-bg-soft px-3 py-2.5 text-[13px] hover:border-ink/20">
                <Link2 className="h-4 w-4 text-brand" /> 새 레퍼런스 수집
              </a>
              <a href="/script" className="flex items-center gap-3 rounded-btn border border-line bg-bg-soft px-3 py-2.5 text-[13px] hover:border-ink/20">
                <FileText className="h-4 w-4 text-brand" /> 스크립트 작성
              </a>
              <a href="/timeline" className="flex items-center gap-3 rounded-btn border border-line bg-bg-soft px-3 py-2.5 text-[13px] hover:border-ink/20">
                <Film className="h-4 w-4 text-brand" /> 타임라인 편집
              </a>
            </div>
          </div>

          <div className="rounded-card border border-line bg-brand-soft p-5">
            <div className="text-[12px] font-semibold text-brand">오늘의 팁</div>
            <p className="mt-2 text-[13px] leading-relaxed text-ink">
              조회수 상위 20% 레퍼런스 3개를 선택해 <b>공통 훅 패턴</b>을 뽑아
              보세요. 첫 3초가 릴스의 절반입니다.
            </p>
            <div className="mt-3">
              <Button variant="dark" size="sm">레퍼런스 분석</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
