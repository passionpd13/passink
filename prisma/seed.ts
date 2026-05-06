import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const CHANNELS = [
  { platform: "ig", handle: "hongkong_life", followers: 2_400_000, color: "#F4C7B8", tags: ["생활", "리뷰"] },
  { platform: "ig", handle: "gadget_review", followers: 890_000, color: "#C7BFE0", tags: ["가전", "리뷰"] },
  { platform: "tt", handle: "cooling_master", followers: 1_100_000, color: "#9BD4BD", tags: ["가전", "여름"] },
  { platform: "ig", handle: "summer_must", followers: 3_200_000, color: "#F2BFC9", tags: ["여름", "감성"] },
  { platform: "tt", handle: "unboxing_king", followers: 640_000, color: "#BFD7EC", tags: ["언박싱"] },
  { platform: "ig", handle: "bestbuy_fan", followers: 420_000, color: "#E8B866", tags: ["가격", "비교"] }
];

const PRODUCT = {
  name: "무선 선풍기",
  category: "가전",
  hashtags: ["#무선선풍기", "#휴대용선풍기", "#cordlessfan"],
  coupangUrl: "https://link.coupang.com/a/XXXXX",
  unitPrice: 39_000,
  commission: 0.03
};

const REF_TEMPLATES = [
  { platform: "ig", channel: "hongkong_life", color: "#F4C7B8", icon: "fan",    duration: 22, views: 2_400_000, tags: ["UGC", "훅강함"],    daysAgo: 5,  selected: true },
  { platform: "tt", channel: "gadget_review", color: "#D9CFC0", icon: "play",   duration: 18, views:   890_000, tags: ["리뷰", "비교"],    daysAgo: 2,  selected: false },
  { platform: "ig", channel: "cooling_master", color: "#9BD4BD", icon: "fan",   duration: 31, views: 1_100_000, tags: ["제품샷", "깔끔"],  daysAgo: 7,  selected: true },
  { platform: "tt", channel: "summer_must",   color: "#F2BFC9", icon: "star",   duration: 15, views: 3_200_000, tags: ["감성", "훅강함"],  daysAgo: 3,  selected: false },
  { platform: "ig", channel: "unboxing_king", color: "#BFD7EC", icon: "box",    duration: 28, views:   640_000, tags: ["언박싱", "정보"],  daysAgo: 6,  selected: true },
  { platform: "ig", channel: "bestbuy_fan",   color: "#E8B866", icon: "tag",    duration: 19, views:   420_000, tags: ["가격", "비교"],    daysAgo: 0,  selected: false }
];

async function main() {
  await prisma.reference.deleteMany();
  await prisma.channel.deleteMany();
  await prisma.product.deleteMany();

  const product = await prisma.product.create({
    data: {
      name: PRODUCT.name,
      category: PRODUCT.category,
      hashtags: JSON.stringify(PRODUCT.hashtags),
      coupangUrl: PRODUCT.coupangUrl,
      unitPrice: PRODUCT.unitPrice,
      commission: PRODUCT.commission
    }
  });

  const channelMap = new Map<string, string>();
  for (const c of CHANNELS) {
    const created = await prisma.channel.create({
      data: {
        platform: c.platform,
        handle: c.handle,
        followers: c.followers,
        avgViews: Math.floor(c.followers * 0.2),
        avatarColor: c.color,
        isFavorite: true,
        tags: JSON.stringify(c.tags)
      }
    });
    channelMap.set(c.handle, created.id);
  }

  for (let i = 0; i < REF_TEMPLATES.length; i++) {
    const t = REF_TEMPLATES[i];
    const postedAt = new Date(Date.now() - t.daysAgo * 86_400_000);
    await prisma.reference.create({
      data: {
        url: `https://${t.platform === "ig" ? "www.instagram.com/reel" : "www.tiktok.com/video"}/seed-${i}`,
        platform: t.platform,
        productId: product.id,
        channelId: channelMap.get(t.channel) ?? null,
        thumbnailColor: t.color,
        thumbnailIcon: t.icon,
        duration: t.duration,
        views: t.views,
        likes: Math.floor(t.views * 0.07),
        saves: Math.floor(t.views * 0.012),
        comments: Math.floor(t.views * 0.004),
        aiTags: JSON.stringify(t.tags),
        isSelected: t.selected,
        postedAt,
        savedAt: postedAt
      }
    });
  }

  // Extra references to fill the library count
  for (let i = 0; i < 41; i++) {
    const channel = CHANNELS[i % CHANNELS.length];
    const platform = i % 3 === 0 ? "tt" : "ig";
    await prisma.reference.create({
      data: {
        url: `https://${platform === "ig" ? "www.instagram.com/reel" : "www.tiktok.com/video"}/filler-${i}`,
        platform,
        productId: product.id,
        channelId: channelMap.get(channel.handle) ?? null,
        thumbnailColor: ["#F4C7B8", "#9BD4BD", "#F2BFC9", "#BFD7EC", "#E8B866", "#D9CFC0", "#C7BFE0"][i % 7],
        thumbnailIcon: ["fan", "play", "star", "box", "tag", "flower", "sparkles"][i % 7],
        duration: 10 + ((i * 7) % 50),
        views: 50_000 + ((i * 91_337) % 4_000_000),
        likes: 1_000 + i * 300,
        saves: 100 + i * 40,
        aiTags: JSON.stringify(["리뷰", "가격"]),
        savedAt: new Date(Date.now() - (i + 8) * 3_600_000)
      }
    });
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
