"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";

const PLATFORM_HINTS: { match: RegExp; key: string }[] = [
  { match: /(taobao|tmall)\.com/i, key: "taobao" },
  { match: /1688\.com/i, key: "1688" },
  { match: /douyin\.com/i, key: "douyin" },
  { match: /tiktok\.com/i, key: "tiktok" },
  { match: /instagram\.com/i, key: "instagram" }
];

const VIOLET_PALETTE = [
  "#8B5CF6", "#A78BFA", "#7C3AED", "#6366F1", "#EC4899",
  "#F472B6", "#06B6D4", "#22C55E", "#F59E0B"
];

const COVER_EMOJIS = ["🎬", "📺", "🎥", "✨", "🛍️", "💄", "👜", "🎁", "📱"];

function detectPlatform(url: string): string | null {
  for (const p of PLATFORM_HINTS) if (p.match.test(url)) return p.key;
  return null;
}

function pick<T>(arr: T[]) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export async function createProjectFromUrl(input: { url: string; title?: string }) {
  const userId = await requireUserId();
  const url = input.url.trim();
  if (!url) return { ok: false as const, error: "URL을 입력해 주세요." };
  let normalized = url;
  if (!/^https?:\/\//i.test(normalized)) normalized = `https://${normalized}`;
  try {
    new URL(normalized);
  } catch {
    return { ok: false as const, error: "올바른 URL이 아닙니다." };
  }
  const platform = detectPlatform(normalized);
  const project = await prisma.videoProject.create({
    data: {
      userId,
      title: input.title?.trim() || "이름 없는 프로젝트",
      sourceUrl: normalized,
      sourcePlatform: platform,
      sourceThumbColor: pick(VIOLET_PALETTE),
      coverEmoji: pick(COVER_EMOJIS),
      status: "working"
    }
  });
  revalidatePath("/app/remix");
  return { ok: true as const, id: project.id };
}

export async function createBlankProject(input: { title: string }) {
  const userId = await requireUserId();
  const title = input.title.trim() || "새 영상 프로젝트";
  const project = await prisma.videoProject.create({
    data: {
      userId,
      title,
      sourceThumbColor: pick(VIOLET_PALETTE),
      coverEmoji: pick(COVER_EMOJIS),
      status: "draft"
    }
  });
  revalidatePath("/app/remix");
  return { ok: true as const, id: project.id };
}

export async function deleteProject(id: string) {
  const userId = await requireUserId();
  const row = await prisma.videoProject.findUnique({ where: { id } });
  if (!row || row.userId !== userId) return;
  await prisma.videoProject.delete({ where: { id } });
  revalidatePath("/app/remix");
}

export async function setProjectStatus(id: string, status: "draft" | "working" | "done") {
  const userId = await requireUserId();
  const row = await prisma.videoProject.findUnique({ where: { id } });
  if (!row || row.userId !== userId) return;
  await prisma.videoProject.update({ where: { id }, data: { status } });
  revalidatePath("/app/remix");
}
