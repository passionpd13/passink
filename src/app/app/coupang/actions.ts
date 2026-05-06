"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { makeDeeplinks, searchProducts, type CoupangProduct } from "@/lib/coupang";
import { generateUniqueCode } from "@/lib/short-url";
import { requireUserId } from "@/lib/session";

export async function connectCoupang(input: {
  accessKey: string;
  secretKey: string;
  agreed: boolean;
}) {
  const userId = await requireUserId();
  if (!input.agreed) return { ok: false as const, error: "약관에 동의해 주세요." };
  if (!input.accessKey.trim() || !input.secretKey.trim()) {
    return { ok: false as const, error: "Access Key와 Secret Key를 모두 입력해 주세요." };
  }
  await prisma.coupangApiKey.upsert({
    where: { userId },
    create: {
      userId,
      accessKey: input.accessKey.trim(),
      secretKey: input.secretKey.trim(),
      agreedAt: new Date()
    },
    update: {
      accessKey: input.accessKey.trim(),
      secretKey: input.secretKey.trim(),
      agreedAt: new Date()
    }
  });
  revalidatePath("/app/coupang");
  revalidatePath("/app");
  return { ok: true as const };
}

export async function disconnectCoupang() {
  const userId = await requireUserId();
  await prisma.coupangApiKey.delete({ where: { userId } }).catch(() => null);
  revalidatePath("/app/coupang");
  revalidatePath("/app");
}

export async function runProductSearch(keyword: string) {
  const userId = await requireUserId();
  if (!keyword.trim()) return { ok: false as const, error: "검색어를 입력해 주세요." };
  try {
    const products = await searchProducts(userId, keyword.trim());
    return { ok: true as const, products };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "검색 실패";
    return { ok: false as const, error: msg };
  }
}

export async function makeAffiliateShortUrl(productUrl: string) {
  const userId = await requireUserId();
  try {
    const [first] = await makeDeeplinks(userId, [productUrl]);
    if (!first) return { ok: false as const, error: "딥링크 생성 실패" };

    const code = await generateUniqueCode();
    const created = await prisma.shortUrl.create({
      data: {
        userId,
        code,
        target: first.shortenUrl || first.landingUrl,
        title: "쿠팡 파트너스",
        isCoupang: true
      }
    });
    revalidatePath("/app/short-url");
    revalidatePath("/app/coupang");
    return {
      ok: true as const,
      code,
      shortUrlId: created.id,
      deeplink: first.shortenUrl || first.landingUrl
    };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "오류 발생";
    return { ok: false as const, error: msg };
  }
}

export type SearchResult =
  | { ok: true; products: CoupangProduct[] }
  | { ok: false; error: string };
