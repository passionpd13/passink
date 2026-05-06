import { prisma } from "@/lib/prisma";
import { CreateForm } from "@/components/short-url/CreateForm";
import { UrlList } from "@/components/short-url/UrlList";
import { ShortUrlTabs, type ShortUrlTabKey } from "@/components/short-url/ShortUrlTabs";
import { requireUserId } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function ShortUrlPage({
  searchParams
}: {
  searchParams?: { tab?: string };
}) {
  const userId = await requireUserId();
  const active: ShortUrlTabKey =
    searchParams?.tab === "list" ? "list" : "create";

  const items = await prisma.shortUrl.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: active === "list" ? 100 : 5
  });

  return (
    <div className="mx-auto max-w-[1100px] px-8 py-10">
      <h1 className="text-center text-[24px] font-bold tracking-tight text-ink">단축URL</h1>

      <div className="mt-6">
        <ShortUrlTabs active={active} />
      </div>

      <div className="mt-10">
        {active === "create" ? (
          <>
            <CreateForm />
            <UrlList items={items} />
          </>
        ) : (
          <UrlList items={items} />
        )}
      </div>
    </div>
  );
}
