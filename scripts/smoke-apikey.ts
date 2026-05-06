// Verify the user-saved API key is fetched by the pipeline lib
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.findFirst({ where: { email: "local@passink.dev" } });
  if (!user) {
    console.log("NO_DEFAULT_USER — open /app once to seed");
    return;
  }

  // Save a fake gemini key
  const fakeKey = "AIzaSy_test_" + Date.now();
  await prisma.userApiKey.upsert({
    where: { userId_provider: { userId: user.id, provider: "gemini" } },
    create: { userId: user.id, provider: "gemini", apiKey: fakeKey },
    update: { apiKey: fakeKey }
  });
  console.log("SAVED gemini key for user");

  // Fetch via helper
  const { getApiKey, hasApiKey } = await import("../src/lib/api-keys");
  const k = await getApiKey(user.id, "gemini");
  const has = await hasApiKey(user.id, "gemini");
  console.log("getApiKey returned:", k === fakeKey ? "MATCH" : "MISMATCH");
  console.log("hasApiKey:", has);

  // Clean up
  await prisma.userApiKey.delete({
    where: { userId_provider: { userId: user.id, provider: "gemini" } }
  });
  const after = await prisma.userApiKey.findUnique({
    where: { userId_provider: { userId: user.id, provider: "gemini" } }
  });
  console.log("AFTER DELETE:", after === null ? "GONE" : "STILL THERE");

  console.log(
    k === fakeKey && has.configured && has.source === "user" && after === null
      ? "✅ API KEY ROUNDTRIP OK"
      : "❌ FAIL"
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
