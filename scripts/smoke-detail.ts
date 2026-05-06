// End-to-end: create project, verify detail page, exercise actions
import { PrismaClient } from "@prisma/client";

const BASE_URL = "http://localhost:3000";
const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.findFirst({ where: { email: "local@passink.dev" } });
  if (!user) {
    console.log("NO_DEFAULT_USER — open /app once to seed");
    return;
  }

  // Create project with seed segments to skip Gemini for the smoke
  const seedSegments = [
    { id: "seg_a", start: 0, end: 4, original: "这个设计太聪明了！", korean: "이 디자인 진짜 똑똑해요!", audioUrl: null, audioStatus: "idle" },
    { id: "seg_b", start: 4, end: 8, original: "只要9块9，包邮到家", korean: "단돈 9.9위안에 무료배송!", audioUrl: null, audioStatus: "idle" },
    { id: "seg_c", start: 8, end: 12, original: "限时优惠，先到先得！", korean: "한정 할인, 선착순!", audioUrl: null, audioStatus: "idle" }
  ];
  const project = await prisma.videoProject.create({
    data: {
      userId: user.id,
      title: "[smoke] 무선 충전기 리믹스",
      sourcePlatform: "taobao",
      sourceUrl: "https://item.taobao.com/item.htm?id=99999",
      coverEmoji: "🔌",
      sourceThumbColor: "#A78BFA",
      status: "working",
      segmentsJson: JSON.stringify(seedSegments),
      voiceId: "supertone-suah"
    }
  });
  console.log("CREATED PROJECT", { id: project.id });

  // 1. Detail page renders
  const detailRes = await fetch(`${BASE_URL}/app/remix/${project.id}`);
  const detailHtml = await detailRes.text();
  console.log("DETAIL STATUS:", detailRes.status);

  const checks = {
    title: detailHtml.includes("무선 충전기 리믹스"),
    seg_a: detailHtml.includes("이 디자인 진짜 똑똑해요"),
    seg_b: detailHtml.includes("단돈 9.9위안"),
    voice_picker: detailHtml.includes("AI 성우 선택"),
    pipeline_steps: detailHtml.includes("AI 번역") && detailHtml.includes("AI 더빙"),
    source_panel: detailHtml.includes("소스 영상"),
    export_panel: detailHtml.includes("내보내기"),
    voice_selected: detailHtml.includes("수아"),
    progress_card: detailHtml.includes("더빙 진행률") && detailHtml.includes("영상 합성")
  };
  Object.entries(checks).forEach(([k, v]) => console.log(`  ${v ? "✅" : "❌"} ${k}`));

  // 2. Wrong-user 404 protection
  const otherUser = await prisma.user.create({
    data: { email: `other_${Date.now()}@test.com`, name: "다른" }
  });
  const otherProj = await prisma.videoProject.create({
    data: { userId: otherUser.id, title: "남의 프로젝트" }
  });
  const otherRes = await fetch(`${BASE_URL}/app/remix/${otherProj.id}`);
  console.log(`OTHER USER PROJECT STATUS: ${otherRes.status} (expect 404)`);

  // cleanup
  await prisma.videoProject.delete({ where: { id: project.id } });
  await prisma.videoProject.delete({ where: { id: otherProj.id } });
  await prisma.user.delete({ where: { id: otherUser.id } });
  console.log("CLEANED UP");

  const ok = Object.values(checks).every(Boolean) && otherRes.status === 404;
  console.log(ok ? "✅ DETAIL E2E OK" : "❌ DETAIL E2E FAILED");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
