import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const ALLOWED = new Set(["isSelected", "isFavorite", "isUsed"]);

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const body = await req.json().catch(() => ({}));
  const field: string = body.field;
  if (!ALLOWED.has(field)) {
    return NextResponse.json({ error: "invalid field" }, { status: 400 });
  }

  const current = await prisma.reference.findUnique({ where: { id: params.id } });
  if (!current) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const updated = await prisma.reference.update({
    where: { id: params.id },
    data: { [field]: !(current as any)[field] }
  });

  return NextResponse.json({ reference: updated });
}
