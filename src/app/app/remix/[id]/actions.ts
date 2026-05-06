"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import {
  makeSegmentId,
  parsePipeline,
  parseSegments,
  type Pipeline,
  type Segment
} from "@/lib/pipeline/types";
import { autoSegmentScript, translateSegments } from "@/lib/pipeline/gemini";
import { synthesize } from "@/lib/pipeline/supertone";
import { getApiKeyOrThrow } from "@/lib/api-keys";

async function loadOwned(id: string) {
  const userId = await requireUserId();
  const project = await prisma.videoProject.findUnique({ where: { id } });
  if (!project || project.userId !== userId) throw new Error("NOT_FOUND");
  return { userId, project };
}

async function persist(
  id: string,
  patch: {
    segments?: Segment[];
    pipeline?: Pipeline;
    title?: string;
    voiceId?: string | null;
    sourceFileUrl?: string | null;
    status?: string;
  }
) {
  await prisma.videoProject.update({
    where: { id },
    data: {
      ...(patch.title !== undefined ? { title: patch.title } : {}),
      ...(patch.voiceId !== undefined ? { voiceId: patch.voiceId } : {}),
      ...(patch.sourceFileUrl !== undefined ? { sourceFileUrl: patch.sourceFileUrl } : {}),
      ...(patch.status ? { status: patch.status } : {}),
      ...(patch.segments ? { segmentsJson: JSON.stringify(patch.segments) } : {}),
      ...(patch.pipeline ? { pipelineJson: JSON.stringify(patch.pipeline) } : {})
    }
  });
  revalidatePath(`/app/remix/${id}`);
  revalidatePath("/app/remix");
}

export async function setTitle(id: string, title: string) {
  await loadOwned(id);
  const trimmed = title.trim() || "이름 없는 프로젝트";
  await persist(id, { title: trimmed });
}

export async function setSourceFile(id: string, dataUrl: string | null) {
  await loadOwned(id);
  await persist(id, { sourceFileUrl: dataUrl });
}

export async function setVoice(id: string, voiceId: string | null) {
  const { project } = await loadOwned(id);
  const pipeline = parsePipeline(project.pipelineJson);
  pipeline.voice = { status: voiceId ? "done" : "idle" };
  await persist(id, { voiceId, pipeline });
}

// ---------- Segment CRUD ----------

export async function addSegment(
  id: string,
  input: { original: string; korean?: string }
) {
  const { project } = await loadOwned(id);
  const segments = parseSegments(project.segmentsJson);
  const last = segments[segments.length - 1];
  const start = last ? last.end : 0;
  const newSeg: Segment = {
    id: makeSegmentId(),
    start,
    end: start + 4,
    original: input.original.trim(),
    korean: (input.korean ?? "").trim(),
    audioUrl: null,
    audioStatus: "idle"
  };
  segments.push(newSeg);
  await persist(id, { segments });
  return { ok: true as const, segmentId: newSeg.id };
}

export async function updateSegment(
  id: string,
  segId: string,
  patch: Partial<Pick<Segment, "original" | "korean" | "start" | "end">>
) {
  const { project } = await loadOwned(id);
  const segments = parseSegments(project.segmentsJson).map((s) =>
    s.id === segId ? { ...s, ...patch } : s
  );
  await persist(id, { segments });
}

export async function deleteSegment(id: string, segId: string) {
  const { project } = await loadOwned(id);
  const segments = parseSegments(project.segmentsJson).filter((s) => s.id !== segId);
  await persist(id, { segments });
}

export async function moveSegment(id: string, segId: string, dir: "up" | "down") {
  const { project } = await loadOwned(id);
  const segments = parseSegments(project.segmentsJson);
  const idx = segments.findIndex((s) => s.id === segId);
  if (idx < 0) return;
  const swap = dir === "up" ? idx - 1 : idx + 1;
  if (swap < 0 || swap >= segments.length) return;
  const next = [...segments];
  [next[idx], next[swap]] = [next[swap], next[idx]];
  await persist(id, { segments: next });
}

// ---------- Pipeline runners ----------

export async function importRawScript(id: string, rawScript: string) {
  const { userId, project } = await loadOwned(id);
  const pipeline = parsePipeline(project.pipelineJson);
  pipeline.prepare = { status: "running", startedAt: new Date().toISOString() };
  await persist(id, { pipeline });

  let segments: Segment[];
  try {
    const apiKey = await getApiKeyOrThrow(userId, "gemini");
    const items = await autoSegmentScript(rawScript, apiKey);
    if (items.length === 0) throw new Error("EMPTY_RESULT");
    segments = items.map((it) => ({
      id: it.id,
      start: 0,
      end: 4,
      original: it.text,
      korean: "",
      audioUrl: null,
      audioStatus: "idle"
    }));
    // crude timing: 3.5s per segment, sequential
    let t = 0;
    segments = segments.map((s) => {
      const start = t;
      const dur = Math.min(6, Math.max(2.5, s.original.length * 0.18));
      t += dur;
      return { ...s, start, end: Number((start + dur).toFixed(2)) };
    });
    pipeline.prepare = {
      status: "done",
      startedAt: pipeline.prepare?.startedAt,
      finishedAt: new Date().toISOString()
    };
    await persist(id, { segments, pipeline, status: "working" });
    return { ok: true as const, count: segments.length };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "오류";
    pipeline.prepare = {
      status: "failed",
      error: msg,
      finishedAt: new Date().toISOString()
    };
    await persist(id, { pipeline });
    if (msg === "GEMINI_NOT_CONFIGURED") {
      // Fallback: split by line
      const lines = rawScript
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      let t = 0;
      const segs: Segment[] = lines.map((line) => {
        const dur = Math.min(6, Math.max(2.5, line.length * 0.18));
        const seg: Segment = {
          id: makeSegmentId(),
          start: Number(t.toFixed(2)),
          end: Number((t + dur).toFixed(2)),
          original: line,
          korean: "",
          audioUrl: null,
          audioStatus: "idle"
        };
        t += dur;
        return seg;
      });
      pipeline.prepare = {
        status: "done",
        finishedAt: new Date().toISOString()
      };
      await persist(id, { segments: segs, pipeline, status: "working" });
      return { ok: true as const, count: segs.length, fallback: true as const };
    }
    return { ok: false as const, error: msg };
  }
}

export async function runTranslation(id: string) {
  const { userId, project } = await loadOwned(id);
  const segments = parseSegments(project.segmentsJson);
  const pipeline = parsePipeline(project.pipelineJson);
  if (segments.length === 0) {
    return { ok: false as const, error: "세그먼트가 비어 있습니다." };
  }

  pipeline.translate = { status: "running", startedAt: new Date().toISOString() };
  await persist(id, { pipeline });

  try {
    const apiKey = await getApiKeyOrThrow(userId, "gemini");
    const map = await translateSegments(
      segments.map((s) => ({ id: s.id, text: s.original })),
      apiKey
    );
    const updated = segments.map((s) => ({ ...s, korean: map.get(s.id) ?? s.korean }));
    pipeline.translate = {
      status: "done",
      finishedAt: new Date().toISOString()
    };
    await persist(id, { segments: updated, pipeline });
    return { ok: true as const, translated: map.size };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "오류";
    pipeline.translate = {
      status: "failed",
      error: msg,
      finishedAt: new Date().toISOString()
    };
    await persist(id, { pipeline });
    return { ok: false as const, error: msg };
  }
}

export async function synthesizeSegment(id: string, segId: string) {
  const { userId, project } = await loadOwned(id);
  if (!project.voiceId) {
    return { ok: false as const, error: "성우를 먼저 선택해 주세요." };
  }
  const segments = parseSegments(project.segmentsJson);
  const target = segments.find((s) => s.id === segId);
  if (!target) return { ok: false as const, error: "세그먼트를 찾을 수 없습니다." };
  if (!target.korean.trim()) {
    return { ok: false as const, error: "한국어 대본이 비어 있습니다." };
  }

  // mark running
  const running = segments.map((s) =>
    s.id === segId ? { ...s, audioStatus: "running" as const, error: null } : s
  );
  await persist(id, { segments: running });

  try {
    const apiKey = await getApiKeyOrThrow(userId, "supertone");
    const { dataUrl } = await synthesize({
      voiceId: project.voiceId,
      text: target.korean,
      apiKey
    });
    const next = segments.map((s) =>
      s.id === segId
        ? { ...s, audioUrl: dataUrl, audioStatus: "done" as const, error: null }
        : s
    );
    await persist(id, { segments: next });
    return { ok: true as const };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "오류";
    const next = segments.map((s) =>
      s.id === segId ? { ...s, audioStatus: "failed" as const, error: msg } : s
    );
    await persist(id, { segments: next });
    return { ok: false as const, error: msg };
  }
}

export async function synthesizeAll(id: string) {
  const { userId, project } = await loadOwned(id);
  if (!project.voiceId) return { ok: false as const, error: "성우를 먼저 선택해 주세요." };
  const segments = parseSegments(project.segmentsJson);
  const pending = segments.filter((s) => s.korean.trim() && s.audioStatus !== "done");
  if (pending.length === 0) return { ok: true as const, synthesized: 0 };

  let apiKey: string;
  try {
    apiKey = await getApiKeyOrThrow(userId, "supertone");
  } catch (e) {
    const msg = e instanceof Error ? e.message : "오류";
    return { ok: false as const, error: msg };
  }

  const pipeline = parsePipeline(project.pipelineJson);
  pipeline.synthesize = { status: "running", startedAt: new Date().toISOString() };
  await persist(id, { pipeline });

  let done = 0;
  let failed = 0;
  for (const seg of pending) {
    try {
      const { dataUrl } = await synthesize({
        voiceId: project.voiceId,
        text: seg.korean,
        apiKey
      });
      seg.audioUrl = dataUrl;
      seg.audioStatus = "done";
      done++;
    } catch (e) {
      seg.audioStatus = "failed";
      seg.error = e instanceof Error ? e.message : "오류";
      failed++;
    }
  }

  pipeline.synthesize = {
    status: failed > 0 ? "failed" : "done",
    finishedAt: new Date().toISOString(),
    error: failed > 0 ? `${failed}개 실패` : undefined
  };
  await persist(id, {
    segments,
    pipeline,
    status: failed === 0 && done > 0 ? "done" : "working"
  });

  return { ok: failed === 0, synthesized: done, failed };
}
