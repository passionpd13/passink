import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export const SHORT_DOMAIN = "pas.ink";

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";

export function generateCode(len = 7) {
  const bytes = crypto.randomBytes(len);
  let out = "";
  for (let i = 0; i < len; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}

export async function generateUniqueCode(len = 7, maxTries = 5) {
  for (let i = 0; i < maxTries; i++) {
    const candidate = generateCode(len);
    const exists = await prisma.shortUrl.findUnique({ where: { code: candidate } });
    if (!exists) return candidate;
  }
  // fallback: longer code
  return generateCode(len + 2);
}

export function isCoupangUrl(url: string) {
  try {
    const u = new URL(url);
    return u.hostname.includes("coupang.com") || u.hostname.includes("link.coupang.com");
  } catch {
    return false;
  }
}

export function formatDisplayShort(code: string) {
  return `${SHORT_DOMAIN}/${code}`;
}
