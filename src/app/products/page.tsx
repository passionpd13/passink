import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Chip";
import { Package, Plus, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { parseTags } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const products = await prisma.product.findMany({
    include: { _count: { select: { references: true, scripts: true, links: true } } },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="mx-auto w-full max-w-[1180px] px-8 py-10">
      <PageHeader
        title="제품"
        subtitle="수익화할 상품을 등록하고 레퍼런스·스크립트·성과를 한 곳에서 관리합니다"
        right={
          <Button variant="dark">
            <Plus className="h-4 w-4" /> 새 제품
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {products.map((p) => {
          const tags = parseTags(p.hashtags);
          return (
            <div
              key={p.id}
              className="rounded-card border border-line bg-bg-card p-5 shadow-card transition hover:shadow-pop"
            >
              <div className="flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-btn bg-brand-soft text-brand">
                  <Package className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[16px] font-semibold">{p.name}</div>
                  <div className="mt-0.5 text-[12px] text-ink-mute">
                    {p.category ?? "미분류"} · 단가{" "}
                    {p.unitPrice ? `₩${p.unitPrice.toLocaleString()}` : "미설정"} · 수수료{" "}
                    {p.commission ? `${(p.commission * 100).toFixed(1)}%` : "—"}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {tags.map((t) => (
                      <Tag key={t}>{t}</Tag>
                    ))}
                  </div>
                </div>
                {p.coupangUrl && (
                  <a href={p.coupangUrl} target="_blank" rel="noreferrer" className="text-ink-mute hover:text-ink">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                <Stat label="레퍼런스" value={p._count.references} />
                <Stat label="스크립트" value={p._count.scripts} />
                <Stat label="파트너스 링크" value={p._count.links} />
              </div>
            </div>
          );
        })}

        {products.length === 0 && (
          <div className="col-span-full rounded-card border border-dashed border-line bg-bg-card px-8 py-16 text-center">
            <p className="text-[15px] font-semibold">아직 등록된 제품이 없습니다</p>
            <p className="mt-1 text-[13px] text-ink-mute">첫 제품을 등록하면 레퍼런스와 스크립트를 묶어 관리할 수 있어요.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-btn border border-line bg-bg-soft px-3 py-2.5">
      <div className="text-[11px] text-ink-mute">{label}</div>
      <div className="mt-0.5 text-[15px] font-bold tracking-tight">{value}</div>
    </div>
  );
}
