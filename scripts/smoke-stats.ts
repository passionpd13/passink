// End-to-end stats: register, add link, simulate 3 visits + 2 clicks, fetch stats tab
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
    email,
    password,
    csrfToken: csrf.token,
    callbackUrl: `${BASE}/app`,
    redirect: "false",
    json: "true"
  });
  const res = await fetch(`${BASE}/api/auth/callback/credentials`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Cookie: csrf.cookie
    },
    body: f.toString(),
    redirect: "manual"
  });
  return pickCookies(res.headers.get("set-cookie"));
}
async function register(email: string, password: string, name: string) {
  await fetch(`${BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, name })
  });
}

async function run() {
  const ts = Date.now();
  const email = `stats_${ts}@test.com`;
  const password = "secret123";

  await register(email, password, "스탯");
  const cookies = await signIn(email, password);
  console.log("LOGGED IN, cookie len:", cookies.length);

  // Add a link via DB so we have something to click
  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient();
  const user = await prisma.user.findUniqueOrThrow({ where: { email } });
  const profile = await prisma.profile.findFirstOrThrow({ where: { userId: user.id } });
  const link = await prisma.linkBlock.create({
    data: {
      profileId: profile.id,
      label: "내 인스타그램",
      url: "https://instagram.com/yeongjin",
      order: 0
    }
  });
  console.log("LINK CREATED:", link.id);

  // Simulate 5 visits with different UAs/IPs
  const uaList = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/17.0",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Safari/604.1",
    "Mozilla/5.0 (Linux; Android 14) Chrome/120.0",
    "Mozilla/5.0 (Windows NT 10.0; rv:120.0) Firefox/120.0"
  ];
  const ips = ["1.1.1.1", "2.2.2.2", "3.3.3.3", "1.1.1.1", "4.4.4.4"];
  const referers = [
    "https://instagram.com/post/123",
    "https://www.youtube.com/",
    "https://t.co/xyz",
    null,
    "https://google.com/search?q=passink"
  ];
  for (let i = 0; i < 5; i++) {
    const headers: Record<string, string> = {
      "User-Agent": uaList[i],
      "X-Forwarded-For": ips[i]
    };
    if (referers[i]) headers["Referer"] = referers[i]!;
    await fetch(`${BASE}/u/${profile.handle}`, { headers });
  }
  console.log("VISITS LOGGED");

  // Click the link 2 times
  await fetch(`${BASE}/api/lnk/${link.id}`, { redirect: "manual" });
  await fetch(`${BASE}/api/lnk/${link.id}`, { redirect: "manual" });
  console.log("CLICKS LOGGED");

  // small delay for fire-and-forget visit writes
  await new Promise((r) => setTimeout(r, 800));

  // Fetch stats tab as the user
  const res = await fetch(`${BASE}/app/profile-link?tab=stats`, {
    headers: { Cookie: cookies }
  });
  const html = await res.text();

  // Verify counts in DB (truthful)
  const visits = await prisma.profileVisit.count({ where: { profileId: profile.id } });
  const linkAfter = await prisma.linkBlock.findUnique({ where: { id: link.id } });
  console.log("DB visits:", visits);
  console.log("DB link clicks:", linkAfter?.clicks);

  // Verify the stats tab serves the value (rendered server side)
  const has내인스타 = html.includes("내 인스타그램");
  const hasChrome = html.includes("Chrome");
  const hasSafari = html.includes("Safari");
  const hasFirefox = html.includes("Firefox");
  console.log("HTML has '내 인스타그램':", has내인스타);
  console.log("HTML has 'Chrome':", hasChrome);
  console.log("HTML has 'Safari':", hasSafari);
  console.log("HTML has 'Firefox':", hasFirefox);

  const ok = visits === 5 && linkAfter?.clicks === 2 && has내인스타 && hasChrome && hasSafari && hasFirefox;
  console.log(ok ? "✅ STATS TRACKING + RENDER OK" : "❌ MISSING DATA");

  await prisma.$disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
