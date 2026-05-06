import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.findFirst({ where: { email: "local@passink.dev" } });
  if (!user) {
    console.log("NO_DEFAULT_USER — open /app once to seed");
    return;
  }

  // Create projects across all statuses
  const a = await prisma.videoProject.create({
    data: {
      userId: user.id,
      title: "[smoke] 무선 선풍기 리믹스",
      sourceUrl: "https://item.taobao.com/item.htm?id=12345",
      sourcePlatform: "taobao",
      status: "working",
      coverEmoji: "🌀"
    }
  });
  const b = await prisma.videoProject.create({
    data: {
      userId: user.id,
      title: "[smoke] 가성비 충전기",
      status: "draft",
      coverEmoji: "🔌"
    }
  });
  const c = await prisma.videoProject.create({
    data: {
      userId: user.id,
      title: "[smoke] 여름 향수 4종",
      status: "done",
      coverEmoji: "💐"
    }
  });

  // verify list page renders project titles
  const html = await fetch("http://localhost:3000/app/remix").then((r) => r.text());
  const titlesShown = ["무선 선풍기", "가성비 충전기", "여름 향수"].every((t) =>
    html.includes(t)
  );
  console.log("ALL TITLES IN HOME HTML:", titlesShown);

  // verify filter
  const workingHtml = await fetch("http://localhost:3000/app/remix?filter=working").then((r) =>
    r.text()
  );
  const onlyWorking =
    workingHtml.includes("무선 선풍기") &&
    !workingHtml.includes("가성비 충전기") &&
    !workingHtml.includes("여름 향수");
  console.log("FILTER=working ISOLATES:", onlyWorking);

  // counts
  const counts = await prisma.videoProject.groupBy({
    by: ["status"],
    where: { userId: user.id },
    _count: { _all: true }
  });
  console.log("COUNTS:", counts);

  // cleanup
  await prisma.videoProject.deleteMany({
    where: { id: { in: [a.id, b.id, c.id] } }
  });
  console.log("CLEANED UP");

  console.log(titlesShown && onlyWorking ? "✅ REMIX CRUD + FILTER OK" : "❌ FAIL");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
