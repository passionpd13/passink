// Verify two signed-in users only see their own short URLs
const BASE = "http://localhost:3000";

async function getCsrf() {
  const res = await fetch(`${BASE}/api/auth/csrf`);
  const json = (await res.json()) as { csrfToken: string };
  return { token: json.csrfToken, cookie: res.headers.get("set-cookie") || "" };
}
function pickCookies(h: string | null) {
  if (!h) return "";
  return h.split(/, (?=[^;]+=)/).map((c) => c.split(";")[0]).join("; ");
}
async function signIn(email: string, password: string) {
  const csrf = await getCsrf();
  const f = new URLSearchParams({
    email, password, csrfToken: csrf.token,
    callbackUrl: `${BASE}/app`, redirect: "false", json: "true"
  });
  const res = await fetch(`${BASE}/api/auth/callback/credentials`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: csrf.cookie },
    body: f.toString(),
    redirect: "manual"
  });
  return pickCookies(res.headers.get("set-cookie"));
}

async function register(email: string, pw: string, name: string) {
  await fetch(`${BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: pw, name })
  });
}

async function listShortUrlsHtml(cookies: string) {
  const res = await fetch(`${BASE}/app/short-url?tab=list`, {
    headers: { Cookie: cookies },
    redirect: "manual"
  });
  return res.text();
}

async function run() {
  const ts = Date.now();
  const a = `iso_a_${ts}@test.com`;
  const b = `iso_b_${ts}@test.com`;
  await register(a, "secret123", "사용자A");
  await register(b, "secret123", "사용자B");

  const cookieA = await signIn(a, "secret123");
  const cookieB = await signIn(b, "secret123");

  // import prisma directly to insert short URLs (simulating that user A created them)
  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient();
  const userA = await prisma.user.findUnique({ where: { email: a } });
  const userB = await prisma.user.findUnique({ where: { email: b } });
  await prisma.shortUrl.create({
    data: { userId: userA!.id, code: "AAA111", target: "https://a.com" }
  });
  await prisma.shortUrl.create({
    data: { userId: userB!.id, code: "BBB222", target: "https://b.com" }
  });

  const htmlA = await listShortUrlsHtml(cookieA);
  const htmlB = await listShortUrlsHtml(cookieB);

  const aSeesAaa = htmlA.includes("AAA111");
  const aSeesBbb = htmlA.includes("BBB222");
  const bSeesBbb = htmlB.includes("BBB222");
  const bSeesAaa = htmlB.includes("AAA111");

  console.log("A sees AAA111 (own)  :", aSeesAaa, "(should be true)");
  console.log("A sees BBB222 (B's)  :", aSeesBbb, "(should be false)");
  console.log("B sees BBB222 (own)  :", bSeesBbb, "(should be true)");
  console.log("B sees AAA111 (A's)  :", bSeesAaa, "(should be false)");

  const ok = aSeesAaa && bSeesBbb && !aSeesBbb && !bSeesAaa;
  console.log(ok ? "✅ DATA ISOLATION OK" : "❌ LEAK");

  await prisma.$disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
