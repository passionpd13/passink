"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { pingGemini } from "@/lib/pipeline/gemini";
import { pingSupertone } from "@/lib/pipeline/supertone";

type Provider = "gemini" | "supertone";

export async function saveApiKey(provider: Provider, apiKey: string) {
  const userId = await requireUserId();
  const trimmed = apiKey.trim();
  if (!trimmed) return { ok: false as const, error: "API 키를 입력해 주세요." };
  if (trimmed.length < 10) return { ok: false as const, error: "키 형식이 올바르지 않은 것 같아요." };

  await prisma.userApiKey.upsert({
    where: { userId_provider: { userId, provider } },
    create: { userId, provider, apiKey: trimmed },
    update: { apiKey: trimmed }
  });
  revalidatePath("/app/remix/settings");
  revalidatePath("/app/remix/find");
  return { ok: true as const };
}

export async function deleteApiKey(provider: Provider) {
  const userId = await requireUserId();
  await prisma.userApiKey
    .delete({ where: { userId_provider: { userId, provider } } })
    .catch(() => null);
  revalidatePath("/app/remix/settings");
  revalidatePath("/app/remix/find");
}

export async function testApiKey(provider: Provider) {
  const userId = await requireUserId();
  const row = await prisma.userApiKey.findUnique({
    where: { userId_provider: { userId, provider } }
  });
  const envFallback =
    provider === "gemini"
      ? process.env.GEMINI_API_KEY
      : process.env.SUPERTONE_API_KEY;
  const key = row?.apiKey || envFallback || "";
  if (!key) return { ok: false as const, error: "키가 설정되어 있지 않습니다." };

  const res =
    provider === "gemini"
      ? await pingGemini(key)
      : await pingSupertone(key);
  if (res.ok) return { ok: true as const };
  return { ok: false as const, error: res.error };
}
