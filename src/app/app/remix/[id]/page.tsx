import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { parsePipeline, parseSegments } from "@/lib/pipeline/types";
import { DetailHeader } from "@/components/remix/detail/DetailHeader";
import { PipelineStepper } from "@/components/remix/detail/PipelineStepper";
import { SourcePanel } from "@/components/remix/detail/SourcePanel";
import { VoicePicker } from "@/components/remix/detail/VoicePicker";
import { SegmentEditor } from "@/components/remix/detail/SegmentEditor";
import { ExportPanel } from "@/components/remix/detail/ExportPanel";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params
}: {
  params: { id: string };
}) {
  const userId = await requireUserId();
  const project = await prisma.videoProject.findUnique({ where: { id: params.id } });
  if (!project || project.userId !== userId) notFound();

  const segments = parseSegments(project.segmentsJson);
  const pipeline = parsePipeline(project.pipelineJson);

  return (
    <div className="space-y-6">
      <DetailHeader
        id={project.id}
        title={project.title}
        status={project.status}
        sourceUrl={project.sourceUrl}
        sourcePlatform={project.sourcePlatform}
      />

      <PipelineStepper pipeline={pipeline} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-6">
          <SourcePanel
            id={project.id}
            sourceUrl={project.sourceUrl}
            sourceFileUrl={project.sourceFileUrl}
          />
          <SegmentEditor
            id={project.id}
            segments={segments}
            hasVoice={!!project.voiceId}
          />
        </div>
        <div className="flex flex-col gap-6">
          <VoicePicker id={project.id} selectedVoiceId={project.voiceId} />
          <ExportPanel segments={segments} />
        </div>
      </div>
    </div>
  );
}
