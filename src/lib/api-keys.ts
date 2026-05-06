import { prisma } from "@/lib/prisma";

export type ApiProvider = "gemini" | "supertone";

const ENV_FALLBACK: Record<ApiProvider, string | undefined> = {
  gemini: process.env.GEMINI_API_KEY || undefined,
  supertone: process.env.SUPERTONE_API_KEY || undefined
};

const FRIENDLY_ERR: Record<ApiProvider, string> = {
  gemini: "GEMINI_NOT_CONFIGURED",
  supertone: "SUPERTONE_NOT_CONFIGURED"
};

/** Get the user's API key, falling back to env vars. Throws if neither found. */
export async function getApiKeyOrThrow(userId: string, provider: ApiProvider) {
  const row = await prisma.userApiKey.findUnique({
    where: { userId_provider: { userId, provider } }
  });
  const key = row?.apiKey || ENV_FALLBACK[provider];
  if (!key) throw new Error(FRIENDLY_ERR[provider]);
  return key;
}

export async function getApiKey(userId: string, provider: ApiProvider): Promise<string | null> {
  const row = await prisma.userApiKey.findUnique({
    where: { userId_provider: { userId, provider } }
  });
  return row?.apiKey || ENV_FALLBACK[provider] || null;
}

export async function hasApiKey(userId: string, provider: ApiProvider): Promise<{
  configured: boolean;
  source: "user" | "env" | "none";
  masked?: string;
}> {
  const row = await prisma.userApiKey.findUnique({
    where: { userId_provider: { userId, provider } }
  });
  if (row?.apiKey) {
    return {
      configured: true,
      source: "user",
      masked: maskKey(row.apiKey)
    };
  }
  if (ENV_FALLBACK[provider]) {
    return { configured: true, source: "env" };
  }
  return { configured: false, source: "none" };
}

export function maskKey(key: string) {
  if (key.length <= 8) return "••••";
  return key.slice(0, 4) + "•".repeat(Math.min(20, key.length - 8)) + key.slice(-4);
}
