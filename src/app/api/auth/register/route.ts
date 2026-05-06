import { NextResponse, type NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

function deriveHandle(email: string) {
  const base = email.split("@")[0]?.toLowerCase().replace(/[^a-z0-9_]/g, "") || "user";
  return base.slice(0, 20) || "user";
}

async function uniqueHandle(base: string) {
  let handle = base;
  let n = 0;
  while (await prisma.profile.findUnique({ where: { handle } })) {
    n++;
    handle = `${base}${n}`;
  }
  return handle;
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as
    | { email?: string; password?: string; name?: string }
    | null;
  if (!body) return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });

  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const name = String(body.name ?? "").trim();

  if (!email || !password) {
    return NextResponse.json({ error: "이메일과 비밀번호를 입력해 주세요." }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: "비밀번호는 6자 이상이어야 합니다." }, { status: 400 });
  }

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    return NextResponse.json({ error: "이미 가입된 이메일입니다." }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const handle = await uniqueHandle(deriveHandle(email));

  await prisma.user.create({
    data: {
      email,
      name: name || null,
      passwordHash,
      profiles: {
        create: {
          handle,
          displayName: name || handle,
          socials: "{}"
        }
      }
    }
  });

  return NextResponse.json({ ok: true });
}
