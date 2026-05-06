import { prisma } from "@/lib/prisma";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { currentUser } from "@/lib/session";
import { getOrCreateProfileForUser } from "@/lib/profile";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const userId = user.id;

  const [ig, coupang, profile] = await Promise.all([
    prisma.instagramAccount.findUnique({ where: { userId } }),
    prisma.coupangApiKey.findUnique({ where: { userId } }),
    getOrCreateProfileForUser(userId)
  ]);

  const badges = {
    instagram: ig ? null : "미연동",
    coupang: coupang ? null : null
  };

  const me = {
    name: user.name ?? null,
    email: user.email ?? null,
    image: user.image ?? null,
    handle: profile.handle
  };

  return (
    <div className="min-h-screen bg-white">
      <TopBar me={me} />
      <div className="flex">
        <Sidebar badges={badges} me={me} />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
