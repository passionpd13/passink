// End-to-end auth smoke test:
// 1. Register two users via /api/auth/register
// 2. Sign in each via NextAuth credentials and capture session cookie
// 3. Hit /app/profile-link as each user → verify each gets their own profile/handle

const BASE = "http://localhost:3000";

async function register(email: string, password: string, name: string) {
  const res = await fetch(`${BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, name })
  });
  return { status: res.status, body: (await res.json().catch(() => null)) as unknown };
}

async function getCsrf() {
  const res = await fetch(`${BASE}/api/auth/csrf`);
  const json = (await res.json()) as { csrfToken: string };
  const setCookie = res.headers.get("set-cookie") || "";
  return { token: json.csrfToken, cookie: setCookie };
}

function pickCookies(setCookieHeader: string | null) {
  if (!setCookieHeader) return "";
  return setCookieHeader
    .split(/, (?=[^;]+=)/)
    .map((c) => c.split(";")[0])
    .join("; ");
}

async function signIn(email: string, password: string) {
  const csrf = await getCsrf();
  const form = new URLSearchParams();
  form.set("email", email);
  form.set("password", password);
  form.set("csrfToken", csrf.token);
  form.set("callbackUrl", `${BASE}/app`);
  form.set("redirect", "false");
  form.set("json", "true");

  const res = await fetch(`${BASE}/api/auth/callback/credentials`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Cookie: csrf.cookie
    },
    body: form.toString(),
    redirect: "manual"
  });
  const cookies = pickCookies(res.headers.get("set-cookie"));
  return { status: res.status, cookies };
}

async function fetchHandle(cookies: string) {
  const res = await fetch(`${BASE}/app/profile-link`, {
    headers: { Cookie: cookies },
    redirect: "manual"
  });
  const html = await res.text();
  const m = html.match(/\/u\/([a-z0-9_]{2,20})/);
  return { status: res.status, handle: m?.[1] ?? null };
}

async function run() {
  const ts = Date.now();
  const a = { email: `alpha_${ts}@test.com`, pw: "secret123", name: "알파" };
  const b = { email: `beta_${ts}@test.com`, pw: "secret123", name: "베타" };

  console.log("REGISTER A", await register(a.email, a.pw, a.name));
  console.log("REGISTER B", await register(b.email, b.pw, b.name));

  const sa = await signIn(a.email, a.pw);
  const sb = await signIn(b.email, b.pw);
  console.log("SIGNIN A status", sa.status, "cookie len", sa.cookies.length);
  console.log("SIGNIN B status", sb.status, "cookie len", sb.cookies.length);

  const ha = await fetchHandle(sa.cookies);
  const hb = await fetchHandle(sb.cookies);
  console.log("HANDLE A", ha);
  console.log("HANDLE B", hb);

  if (ha.handle && hb.handle && ha.handle !== hb.handle) {
    console.log("✅ PER-USER ISOLATION OK");
  } else {
    console.log("❌ ISOLATION FAILED");
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
