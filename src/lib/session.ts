import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Auth-gating is currently OFF — falls back to a single default user so the
// whole app works without logging in. Re-enable strict auth by restoring
// `src/middleware.ts` and switching `requireUserId` to throw on missing session.
const DEFAULT_EMAIL = "local@passink.dev";
const DEFAULT_NAME = "yeongjin";

async function getOrCreateDefaultUser() {
  return prisma.user.upsert({
    where: { email: DEFAULT_EMAIL },
    update: {},
    create: {
      email: DEFAULT_EMAIL,
      name: DEFAULT_NAME
    }
  });
}

export async function requireUserId(): Promise<string> {
  const session = await auth();
  if (session?.user?.id) return session.user.id;
  const user = await getOrCreateDefaultUser();
  return user.id;
}

export async function currentUser() {
  const session = await auth();
  if (session?.user?.id) {
    return {
      id: session.user.id,
      email: session.user.email ?? null,
      name: session.user.name ?? null,
      image: session.user.image ?? null
    };
  }
  const user = await getOrCreateDefaultUser();
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    image: user.image
  };
}
