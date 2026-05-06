import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseUrl } from "@/lib/ingest";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const urls: string[] = Array.isArray(body.urls) ? body.urls : [];

  let added = 0;
  let failed = 0;
  const errors: string[] = [];

  for (const raw of urls) {
    const parsed = parseUrl(raw);
    if (!parsed) {
      failed++;
      errors.push(`unsupported: ${raw}`);
      continue;
    }

    try {
      let channelId: string | undefined;
      if (parsed.handle) {
        const ch = await prisma.channel.upsert({
          where: {
            platform_handle: { platform: parsed.platform, handle: parsed.handle }
          },
          update: {},
          create: {
            platform: parsed.platform,
            handle: parsed.handle,
            followers: 10_000 + Math.floor(Math.random() * 2_000_000),
            avgViews: 50_000 + Math.floor(Math.random() * 500_000),
            avatarColor:
              ["#BFD7EC", "#F4C7B8", "#9BD4BD", "#F2BFC9", "#E8B866", "#C7BFE0"][
                Math.floor(Math.random() * 6)
              ]
          }
        });
        channelId = ch.id;
      }

      await prisma.reference.upsert({
        where: { url: parsed.url },
        update: {},
        create: {
          url: parsed.url,
          platform: parsed.platform,
          channelId,
          thumbnailColor: parsed.thumbnailColor,
          thumbnailIcon: parsed.thumbnailIcon,
          duration: parsed.duration,
          views: parsed.views,
          likes: parsed.likes,
          saves: parsed.saves,
          aiTags: JSON.stringify(parsed.aiTags)
        }
      });
      added++;
    } catch (e: any) {
      failed++;
      errors.push(`${raw}: ${e?.message ?? "unknown"}`);
    }
  }

  return NextResponse.json({ added, failed, errors: errors.slice(0, 5) });
}
