import { WorkspaceGreeting } from "@/components/dashboard/WorkspaceGreeting";
import {
  CoupangCard,
  InstagramCard,
  ProfileLinkCard
} from "@/components/dashboard/QuickCards";
import { MonthCalendar } from "@/components/dashboard/MonthCalendar";
import { currentUser } from "@/lib/session";

export default async function AppHomePage() {
  const user = await currentUser();
  const displayName = user?.name?.trim() || user?.email?.split("@")[0] || "친구";

  return (
    <div className="mx-auto max-w-[1200px] px-8 py-10">
      <WorkspaceGreeting name={displayName} />

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          <ProfileLinkCard />
          <InstagramCard />
          <CoupangCard />
        </div>

        <MonthCalendar />
      </div>
    </div>
  );
}
