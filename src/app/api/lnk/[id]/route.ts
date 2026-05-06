import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const link = await prisma.linkBlock.findUnique({ where: { id: params.id } });
  if (!link || !link.url) {
    return NextResponse.redirect(new URL("/", req.url), 307);
  }
  prisma.linkBlock
    .update({ where: { id: link.id }, data: { clicks: { increment: 1 } } })
    .catch(() => null);
  return NextResponse.redirect(link.url, 302);
}
