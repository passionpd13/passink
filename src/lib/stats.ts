import { prisma } from "@/lib/prisma";
import { detectBrowser, detectOS, parseRefHost } from "@/lib/ua";

export type ProfileStats = Awaited<ReturnType<typeof getProfileStats>>;

function ymd(d: Date) {
  return d.toISOString().slice(0, 10);
}

function countBy<T, K extends string>(items: T[], key: (t: T) => K) {
  const m = new Map<K, number>();
  for (const it of items) {
    const k = key(it);
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  return Array.from(m.entries())
    .map(([k, count]) => ({ key: k as string, count }))
    .sort((a, b) => b.count - a.count);
}

export async function getProfileStats(profileId: string) {
  const since = new Date();
  since.setUTCHours(0, 0, 0, 0);
  since.setUTCDate(since.getUTCDate() - 29); // 30-day window inclusive

  const [visits, links] = await Promise.all([
    prisma.profileVisit.findMany({
      where: { profileId, visitedAt: { gte: since } },
      select: { visitedAt: true, ip: true, ua: true, refer: true }
    }),
    prisma.linkBlock.findMany({
      where: { profileId },
      orderBy: { clicks: "desc" },
      take: 5
    })
  ]);

  // Daily aggregation — fill all 30 days
  const dailyMap = new Map<string, { views: number; ips: Set<string> }>();
  for (let i = 0; i < 30; i++) {
    const d = new Date(since);
    d.setUTCDate(d.getUTCDate() + i);
    dailyMap.set(ymd(d), { views: 0, ips: new Set() });
  }
  visits.forEach((v) => {
    const k = ymd(v.visitedAt);
    const day = dailyMap.get(k);
    if (day) {
      day.views++;
      if (v.ip) day.ips.add(v.ip);
    }
  });
  const trend = Array.from(dailyMap.entries()).map(([date, d]) => ({
    date,
    label: date.slice(5).replace("-", "/"),
    views: d.views,
    unique: d.ips.size
  }));

  const totalViews = visits.length;
  const uniqueVisitors = new Set(
    visits.map((v) => v.ip).filter((x): x is string => !!x)
  ).size;

  const browsers = countBy(visits, (v) => detectBrowser(v.ua) as string).slice(0, 5);
  const oses = countBy(visits, (v) => detectOS(v.ua) as string).slice(0, 5);
  const referrers = countBy(visits, (v) => parseRefHost(v.refer) as string).slice(0, 5);

  return {
    totalViews,
    uniqueVisitors,
    trend,
    topLinks: links.map((l) => ({
      id: l.id,
      label: l.label,
      url: l.url,
      clicks: l.clicks
    })),
    browsers,
    oses,
    referrers
  };
}
