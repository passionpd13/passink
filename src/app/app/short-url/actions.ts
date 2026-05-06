"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { generateUniqueCode, isCoupangUrl } from "@/lib/short-url";
import { requireUserId } from "@/lib/session";

export async function createShortUrl(input: { target: string; title?: string }) {
  const userId = await requireUserId();
  const target = input.target.trim();
  if (!target) return { ok: false as const, error: "URL을 입력해 주세요." };
  let normalized = target;
  if (!/^https?:\/\//i.test(normalized)) {
    normalized = `https://${normalized}`;
  }
  try {
    new URL(normalized);
  } catch {
    return { ok: false as const, error: "올바른 URL이 아닙니다." };
  }

  const code = await generateUniqueCode();
  const created = await prisma.shortUrl.create({
    data: {
      userId,
      code,
      target: normalized,
      title: input.title?.trim() || null,
      isCoupang: isCoupangUrl(normalized)
    }
  });
  revalidatePath("/app/short-url");
  return { ok: true as const, id: created.id, code };
}

export async function deleteShortUrl(id: string) {
  const userId = await requireUserId();
  const row = await prisma.shortUrl.findUnique({ where: { id } });
  if (!row || row.userId !== userId) return;
  await prisma.shortUrl.delete({ where: { id } });
  revalidatePath("/app/short-url");
}
