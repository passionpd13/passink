import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const favoriteOnly = url.searchParams.get("favorite") === "1";

  const rows = await prisma.channel.findMany({
    where: favoriteOnly ? { isFavorite: true } : undefined,
    include: {
      _count: { select: { references: true } }
    },
    orderBy: { followers: "desc" }
  });

  const channels = rows.map((c) => ({
    id: c.id,
    platform: c.platform,
    handle: c.handle,
    displayName: c.displayName,
    followers: c.followers,
    avgViews: c.avgViews,
    isFavorite: c.isFavorite,
    color: c.avatarColor,
    initials: c.handle.slice(0, 2).toUpperCase(),
    hasNew: c._count.references > 0 && Math.random() > 0.4,
    referenceCount: c._count.references
  }));

  return NextResponse.json({ channels });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { platform, handle } = body as { platform: string; handle: string };
  if (!platform || !handle) {
    return NextResponse.json({ error: "platform/handle required" }, { status: 400 });
  }
  const channel = await prisma.channel.upsert({
    where: { platform_handle: { platform, handle } },
    update: { isFavorite: true },
    create: {
      platform,
      handle,
      isFavorite: true,
      followers: 100_000 + Math.floor(Math.random() * 2_000_000),
      avgViews: 30_000 + Math.floor(Math.random() * 500_000)
    }
  });
  return NextResponse.json({ channel });
}
