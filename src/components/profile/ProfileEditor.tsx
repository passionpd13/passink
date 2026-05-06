"use client";

import { useEffect } from "react";
import type { ProfileWithLinks, Socials } from "@/lib/profile";
import type { ProfileStats } from "@/lib/stats";
import { useProfileStore } from "@/lib/store/profile-store";
import { ProfileTabs } from "./ProfileTabs";
import type { ProfileTabKey } from "./tab-keys";
import { MobilePreview } from "./MobilePreview";
import { LinksTab } from "./tabs/LinksTab";
import { BasicInfoTab } from "./tabs/BasicInfoTab";
import { DesignTab } from "./tabs/DesignTab";
import { BusinessTab } from "./tabs/BusinessTab";
import { StatsTab } from "./tabs/StatsTab";
import { ProposalsTab } from "./tabs/StubTabs";

export function ProfileEditor({
  initial,
  socials,
  active,
  stats
}: {
  initial: ProfileWithLinks;
  socials: Socials;
  active: ProfileTabKey;
  stats: ProfileStats;
}) {
  const hydrate = useProfileStore((s) => s.hydrate);
  const syncLinks = useProfileStore((s) => s.syncLinksFromServer);

  useEffect(() => {
    hydrate(initial, socials);
  }, [hydrate, initial, socials]);

  useEffect(() => {
    syncLinks(initial.links);
  }, [initial.links, syncLinks]);

  return (
    <>
      <ProfileTabs active={active} />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-h-[400px] py-8">
          {active === "basic" && <BasicInfoTab />}
          {active === "links" && <LinksTab />}
          {active === "design" && <DesignTab />}
          {active === "business" && <BusinessTab />}
          {active === "stats" && <StatsTab stats={stats} />}
          {active === "proposals" && <ProposalsTab />}
        </div>
        <div className="py-8">
          <MobilePreview />
        </div>
      </div>
    </>
  );
}
