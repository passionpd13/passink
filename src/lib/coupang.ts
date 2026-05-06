import crypto from "crypto";
import { prisma } from "@/lib/prisma";

const HOST = "https://api-gateway.coupang.com";

export type CoupangProduct = {
  productId: number;
  productName: string;
  productPrice: number;
  productImage: string;
  productUrl: string;
  isRocket: boolean;
  isFreeShipping: boolean;
  categoryName: string;
};

export async function getCoupangKey(userId: string) {
  return prisma.coupangApiKey.findUnique({ where: { userId } });
}

function generateAuth(method: string, path: string, query: string, accessKey: string, secretKey: string) {
  const datetime =
    new Date().toISOString().substring(0, 19).replace(/[-:]/g, "") + "Z";
  const message = datetime + method.toUpperCase() + path + query;
  const signature = crypto
    .createHmac("sha256", secretKey)
    .update(message)
    .digest("hex");
  return `CEA algorithm=HmacSHA256, access-key=${accessKey}, signed-date=${datetime}, signature=${signature}`;
}

async function coupangFetch(
  userId: string,
  method: "GET" | "POST",
  path: string,
  query = "",
  body?: unknown
) {
  const key = await getCoupangKey(userId);
  if (!key) throw new Error("COUPANG_NOT_CONNECTED");

  const auth = generateAuth(method, path, query, key.accessKey, key.secretKey);
  const url = `${HOST}${path}${query}`;
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: auth,
      "Content-Type": "application/json"
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store"
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`COUPANG_HTTP_${res.status}: ${text.slice(0, 200)}`);
  }
  return res.json();
}

export async function searchProducts(
  userId: string,
  keyword: string,
  limit = 20
): Promise<CoupangProduct[]> {
  const path = "/v2/providers/affiliate_open_api/apis/openapi/v1/products/search";
  const q = `?keyword=${encodeURIComponent(keyword)}&limit=${limit}`;
  const json = (await coupangFetch(userId, "GET", path, q)) as {
    data?: { productData?: CoupangProduct[] } | CoupangProduct[];
  };
  const data = (json as { data?: unknown }).data;
  if (Array.isArray(data)) return data as CoupangProduct[];
  if (data && typeof data === "object" && "productData" in data) {
    return ((data as { productData?: CoupangProduct[] }).productData ?? []);
  }
  return [];
}

export async function makeDeeplinks(userId: string, coupangUrls: string[]) {
  const path = "/v2/providers/affiliate_open_api/apis/openapi/v1/deeplink";
  const json = (await coupangFetch(userId, "POST", path, "", { coupangUrls })) as {
    data?: { originalUrl: string; shortenUrl: string; landingUrl: string }[];
  };
  return json.data ?? [];
}
