import { ExternalLink } from "lucide-react";
import { getCoupangKey } from "@/lib/coupang";
import { CoupangTabs } from "@/components/coupang/CoupangTabs";
import { getCoupangTab } from "@/components/coupang/tab-keys";
import { ConnectForm } from "@/components/coupang/ConnectForm";
import { ConnectedBanner } from "@/components/coupang/Connected";
import { SearchTab } from "@/components/coupang/SearchTab";
import { UrlBuilderTab } from "@/components/coupang/UrlBuilderTab";
import { RevenueTab } from "@/components/coupang/RevenueTab";
import { requireUserId } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function CoupangPage({
  searchParams
}: {
  searchParams?: { tab?: string };
}) {
  const userId = await requireUserId();
  const key = await getCoupangKey(userId);
  const active = getCoupangTab(searchParams?.tab);

  return (
    <div className="mx-auto max-w-[1100px] px-8 py-10">
      <h1 className="flex items-center justify-center gap-2 text-center text-[24px] font-bold tracking-tight text-ink">
        쿠팡 파트너스
        <a
          href="https://partners.coupang.com"
          target="_blank"
          rel="noreferrer"
          className="text-ink-mute hover:text-ink"
          aria-label="쿠팡 파트너스 새창"
        >
          <ExternalLink className="h-4 w-4" />
        </a>
      </h1>

      <div className="mt-6">
        <CoupangTabs active={active} />
      </div>

      {!key ? (
        <ConnectForm />
      ) : (
        <>
          <ConnectedBanner accessKey={key.accessKey} />
          {active === "search" && <SearchTab />}
          {active === "builder" && <UrlBuilderTab />}
          {active === "revenue" && <RevenueTab />}
        </>
      )}
    </div>
  );
}
