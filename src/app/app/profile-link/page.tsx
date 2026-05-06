import { ProfileLinkHeader } from "@/components/profile/ProfileLinkHeader";
import { ProfileEditor } from "@/components/profile/ProfileEditor";
import { getTabFromParams } from "@/components/profile/tab-keys";
import { getOrCreateProfileForUser, parseSocials } from "@/lib/profile";
import { getProfileStats } from "@/lib/stats";
import { requireUserId } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function ProfileLinkPage({
  searchParams
}: {
  searchParams?: { tab?: string };
}) {
  const userId = await requireUserId();
  const profile = await getOrCreateProfileForUser(userId);
  const socials = parseSocials(profile.socials);
  const active = getTabFromParams(searchParams?.tab ?? null);
  const stats = await getProfileStats(profile.id);

  return (
    <div className="mx-auto max-w-[1200px] px-8 py-10">
      <ProfileLinkHeader
        handle={profile.handle}
        todayViews={stats.trend[stats.trend.length - 1]?.views ?? 0}
        yesterdayViews={stats.trend[stats.trend.length - 2]?.views ?? 0}
      />
      <div className="mt-6">
        <ProfileEditor
          initial={profile}
          socials={socials}
          active={active}
          stats={stats}
        />
      </div>
    </div>
  );
}
