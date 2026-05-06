import { prisma } from "@/lib/prisma";
import { InstagramTabs } from "@/components/instagram/InstagramTabs";
import { getIgTab } from "@/components/instagram/tab-keys";
import { InstagramHeader } from "@/components/instagram/Header";
import { ConnectionGate } from "@/components/instagram/ConnectionGate";
import { DashboardTab } from "@/components/instagram/tabs/DashboardTab";
import { AutoReplyTab } from "@/components/instagram/tabs/AutoReplyTab";
import { CampaignTab } from "@/components/instagram/tabs/CampaignTab";
import { RaffleTab } from "@/components/instagram/tabs/RaffleTab";
import { PerformanceTab } from "@/components/instagram/tabs/PerformanceTab";
import { requireUserId } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function InstagramPage({
  searchParams
}: {
  searchParams?: { tab?: string };
}) {
  const userId = await requireUserId();
  const active = getIgTab(searchParams?.tab);
  const account = await prisma.instagramAccount.findUnique({ where: { userId } });
  const connected = !!account;

  const [autoReplies, campaigns, raffles, sent, replied, clicked] = await Promise.all([
    prisma.dmAutoReply.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
    prisma.dmCampaign.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
    prisma.raffle.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
    prisma.dmEvent.count({ where: { userId, type: "sent" } }),
    prisma.dmEvent.count({ where: { userId, type: "replied" } }),
    prisma.dmEvent.count({ where: { userId, type: "clicked" } })
  ]);

  return (
    <div className="mx-auto max-w-[1200px] px-8 py-10">
      <InstagramHeader account={account} />

      <div className="mt-6">
        <InstagramTabs active={active} />
      </div>

      <div className="mt-8">
        {active === "dashboard" && <DashboardTab connected={connected} />}

        {active === "auto" && (
          <div className="relative min-h-[400px]">
            <AutoReplyTab items={autoReplies} />
            {!connected && <ConnectionGate message={"자동응답 캠페인을 만들려면\n인스타그램을 먼저 연결해 주세요."} />}
          </div>
        )}

        {active === "campaign" && (
          <div className="relative min-h-[400px]">
            <CampaignTab items={campaigns} />
            {!connected && <ConnectionGate message={"단체 발송을 사용하려면\n인스타그램을 먼저 연결해 주세요."} />}
          </div>
        )}

        {active === "raffle" && (
          <div className="relative min-h-[400px]">
            <RaffleTab items={raffles} />
            {!connected && <ConnectionGate message={"댓글 추첨을 사용하려면\n인스타그램을 먼저 연결해 주세요."} />}
          </div>
        )}

        {active === "performance" && (
          <PerformanceTab
            totals={{
              sent,
              delivered: sent,
              replied,
              clicked
            }}
          />
        )}
      </div>
    </div>
  );
}
