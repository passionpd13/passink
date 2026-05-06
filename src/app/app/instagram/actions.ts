"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";

function bump() {
  revalidatePath("/app/instagram");
  revalidatePath("/app");
}

// ---------- Account (demo connect; real OAuth later) ----------

export async function connectDemoInstagram(input: { username: string }) {
  const userId = await requireUserId();
  const username = input.username.replace(/^@/, "").trim();
  if (!username) return { ok: false as const, error: "사용자명을 입력해 주세요." };
  await prisma.instagramAccount.upsert({
    where: { userId },
    create: {
      userId,
      username,
      followerCount: Math.floor(800 + Math.random() * 400)
    },
    update: { username }
  });
  bump();
  return { ok: true as const };
}

export async function disconnectInstagram() {
  const userId = await requireUserId();
  await prisma.instagramAccount.delete({ where: { userId } }).catch(() => null);
  bump();
}

// ---------- Auto Reply ----------

export async function createAutoReply(input: {
  name: string;
  triggerType: string;
  triggerValue: string;
  message: string;
}) {
  const userId = await requireUserId();
  if (!input.name.trim() || !input.message.trim()) {
    return { ok: false as const, error: "캠페인 이름과 메시지를 입력해 주세요." };
  }
  await prisma.dmAutoReply.create({
    data: {
      userId,
      name: input.name.trim(),
      triggerType: input.triggerType,
      triggerValue: input.triggerValue.trim(),
      message: input.message.trim()
    }
  });
  bump();
  return { ok: true as const };
}

export async function toggleAutoReply(id: string, active: boolean) {
  const userId = await requireUserId();
  const row = await prisma.dmAutoReply.findUnique({ where: { id } });
  if (!row || row.userId !== userId) return;
  await prisma.dmAutoReply.update({ where: { id }, data: { active } });
  bump();
}

export async function deleteAutoReply(id: string) {
  const userId = await requireUserId();
  const row = await prisma.dmAutoReply.findUnique({ where: { id } });
  if (!row || row.userId !== userId) return;
  await prisma.dmAutoReply.delete({ where: { id } });
  bump();
}

// ---------- Campaign ----------

export async function createCampaign(input: {
  name: string;
  message: string;
  audience: string;
}) {
  const userId = await requireUserId();
  if (!input.name.trim() || !input.message.trim()) {
    return { ok: false as const, error: "이름과 메시지를 입력해 주세요." };
  }
  const account = await prisma.instagramAccount.findUnique({ where: { userId } });
  await prisma.dmCampaign.create({
    data: {
      userId,
      name: input.name.trim(),
      message: input.message.trim(),
      audience: input.audience,
      recipients: account ? Math.min(account.followerCount, 500) : 0
    }
  });
  bump();
  return { ok: true as const };
}

export async function startCampaign(id: string) {
  const userId = await requireUserId();
  const c = await prisma.dmCampaign.findUnique({ where: { id } });
  if (!c || c.userId !== userId) return;
  await prisma.dmCampaign.update({
    where: { id },
    data: { status: "sending", sentAt: new Date() }
  });
  await prisma.dmCampaign.update({
    where: { id },
    data: { status: "done", sent: c.recipients }
  });
  await prisma.dmEvent.createMany({
    data: Array.from({ length: Math.min(c.recipients, 50) }).map(() => ({
      userId,
      type: "sent",
      referenceId: id
    }))
  });
  bump();
}

export async function deleteCampaign(id: string) {
  const userId = await requireUserId();
  const row = await prisma.dmCampaign.findUnique({ where: { id } });
  if (!row || row.userId !== userId) return;
  await prisma.dmCampaign.delete({ where: { id } });
  bump();
}

// ---------- Raffle ----------

const SAMPLE_USERNAMES = [
  "minji_kim", "hyun_jeong", "yoo_dahyun", "joo_won", "seo_jin",
  "park_yumi", "lee_seul", "kang_hyo", "han_sora", "noh_eunbi",
  "jung_taehee", "kim_jiwoo", "shin_hye", "im_subin", "go_yejin",
  "moon_seo", "ahn_jihye", "yang_minkyu", "oh_haerin", "bae_yunjin"
];

function fakeComments(count: number, keyword: string | undefined) {
  const arr: { username: string; text: string }[] = [];
  for (let i = 0; i < count; i++) {
    const u = SAMPLE_USERNAMES[(i * 7) % SAMPLE_USERNAMES.length];
    const includes = keyword && i % 3 === 0;
    const text = includes
      ? `${keyword} 저요!! 너무 갖고 싶어요 🙏`
      : ["대박이에요👍", "참여합니다~", "꼭 당첨되고싶어요", "나눔 감사해요!", "❤️"][
          i % 5
        ];
    arr.push({ username: u, text });
  }
  return arr;
}

export async function createRaffle(input: {
  postUrl: string;
  keyword?: string;
  dedupe?: boolean;
  winnerCount?: number;
}) {
  const userId = await requireUserId();
  if (!input.postUrl.trim()) {
    return { ok: false as const, error: "게시물 URL을 입력해 주세요." };
  }
  const comments = fakeComments(60, input.keyword);
  const created = await prisma.raffle.create({
    data: {
      userId,
      postUrl: input.postUrl.trim(),
      rule: JSON.stringify({
        keyword: input.keyword ?? "",
        dedupe: input.dedupe ?? true,
        winners: input.winnerCount ?? 3
      }),
      comments: JSON.stringify(comments)
    }
  });
  bump();
  return { ok: true as const, id: created.id };
}

export async function drawRaffle(id: string) {
  const userId = await requireUserId();
  const raffle = await prisma.raffle.findUnique({ where: { id } });
  if (!raffle || raffle.userId !== userId) return;
  const rule = JSON.parse(raffle.rule || "{}") as {
    keyword?: string;
    dedupe?: boolean;
    winners?: number;
  };
  const comments = JSON.parse(raffle.comments || "[]") as {
    username: string;
    text: string;
  }[];

  let pool = [...comments];
  if (rule.keyword) {
    pool = pool.filter((c) => c.text.includes(rule.keyword!));
  }
  if (rule.dedupe !== false) {
    const seen = new Set<string>();
    pool = pool.filter((c) => {
      if (seen.has(c.username)) return false;
      seen.add(c.username);
      return true;
    });
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const winners = pool.slice(0, rule.winners ?? 3);
  await prisma.raffle.update({
    where: { id },
    data: {
      winners: JSON.stringify(winners),
      status: "drawn",
      drawnAt: new Date()
    }
  });
  bump();
}

export async function deleteRaffle(id: string) {
  const userId = await requireUserId();
  const row = await prisma.raffle.findUnique({ where: { id } });
  if (!row || row.userId !== userId) return;
  await prisma.raffle.delete({ where: { id } });
  bump();
}
