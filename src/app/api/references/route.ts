import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const rows = await prisma.reference.findMany({
    include: { channel: true },
    orderBy: { savedAt: "desc" }
  });

  const references = rows.map((r) => ({
    id: r.id,
    platform: r.platform,
    thumbnailColor: r.thumbnailColor,
    thumbnailIcon: r.thumbnailIcon,
    duration: r.duration,
    views: r.views,
    likes: r.likes,
    saves: r.saves,
    comments: r.comments,
    savedAt: r.savedAt,
    isSelected: r.isSelected,
    isFavorite: r.isFavorite,
    isUsed: r.isUsed,
    aiTags: r.aiTags,
    channel: r.channel
      ? { handle: r.channel.handle, followers: r.channel.followers }
      : null
  }));

  return NextResponse.json({ references });
}
