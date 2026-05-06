import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: { code: string } }
) {
  const row = await prisma.shortUrl.findUnique({ where: { code: params.code } });
  if (!row) {
    return NextResponse.redirect(new URL("/", _req.url), 307);
  }
  // fire-and-forget click increment
  prisma.shortUrl
    .update({ where: { id: row.id }, data: { clicks: { increment: 1 } } })
    .catch(() => null);
  return NextResponse.redirect(row.target, 302);
}
