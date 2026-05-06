import { Film } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { ProjectFilters, type ProjectFilter } from "@/components/remix/ProjectFilters";
import { ProjectCard } from "@/components/remix/ProjectCard";
import { HomeActions } from "@/components/remix/HomeActions";
import { StartGuide } from "@/components/remix/StartGuide";
import { BeforeAfterShowcase } from "@/components/remix/BeforeAfterShowcase";

export const dynamic = "force-dynamic";

export default async function RemixHomePage({
  searchParams
}: {
  searchParams?: { filter?: string };
}) {
  const userId = await requireUserId();
  const filter: ProjectFilter =
    searchParams?.filter === "working"
      ? "working"
      : searchParams?.filter === "done"
        ? "done"
        : "all";

  const where = filter === "all" ? { userId } : { userId, status: filter };

  const [projects, all, working, done] = await Promise.all([
    prisma.videoProject.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 60
    }),
    prisma.videoProject.count({ where: { userId } }),
    prisma.videoProject.count({ where: { userId, status: "working" } }),
    prisma.videoProject.count({ where: { userId, status: "done" } })
  ]);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-[24px] font-bold tracking-tight text-ink">
              <Film className="h-5 w-5 text-violet-500" />
              영상 프로젝트
            </h1>
            <p className="mt-1 text-[13px] text-ink-mute">
              자동으로 완성된 숏폼(릴스, 쇼츠, 틱톡) 비디오 프로젝트들을 관리합니다.
            </p>
          </div>
          <HomeActions />
        </header>

        <div className="mt-6">
          <ProjectFilters active={filter} counts={{ all, working, done }} />
        </div>

        {projects.length === 0 ? (
          <div className="mt-10">
            <BeforeAfterShowcase />
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {projects.map((p) => (
              <ProjectCard key={p.id} row={p} />
            ))}
          </div>
        )}
      </div>

      <div>
        <StartGuide />
      </div>
    </div>
  );
}
