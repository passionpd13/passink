import { prisma } from "@/lib/prisma";

export type Socials = {
  instagram?: string;
  youtube?: string;
  tiktok?: string;
  x?: string;
};

export function parseSocials(raw: string): Socials {
  try {
    return JSON.parse(raw) as Socials;
  } catch {
    return {};
  }
}

export function parseCategories(raw: string): string[] {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function deriveHandle(seed: string) {
  const base = seed.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 20);
  return base || "user";
}

async function uniqueHandle(base: string) {
  let handle = base;
  let n = 0;
  while (await prisma.profile.findUnique({ where: { handle } })) {
    n++;
    handle = `${base}${n}`;
  }
  return handle;
}

export async function getOrCreateProfileForUser(userId: string) {
  const existing = await prisma.profile.findFirst({
    where: { userId },
    include: { links: { orderBy: { order: "asc" } } }
  });
  if (existing) return existing;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  const seed = user?.email?.split("@")[0] ?? user?.name ?? "user";
  const handle = await uniqueHandle(deriveHandle(seed));

  return prisma.profile.create({
    data: {
      userId,
      handle,
      displayName: user?.name || handle,
      socials: "{}"
    },
    include: { links: { orderBy: { order: "asc" } } }
  });
}

export type ProfileWithLinks = Awaited<ReturnType<typeof getOrCreateProfileForUser>>;
export type LinkBlockRow = ProfileWithLinks["links"][number];
