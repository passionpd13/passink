"use server";

import { analyzeProductImage, type ImageAnalysis } from "@/lib/pipeline/vision";
import { getApiKeyOrThrow } from "@/lib/api-keys";
import { requireUserId } from "@/lib/session";

export type AnalysisResult =
  | { ok: true; analysis: ImageAnalysis }
  | { ok: false; error: string };

export async function analyzeImage(dataUrl: string): Promise<AnalysisResult> {
  const userId = await requireUserId();
  if (!dataUrl?.startsWith("data:image/")) {
    return { ok: false, error: "이미지 데이터가 올바르지 않습니다." };
  }
  if (dataUrl.length > 8_000_000) {
    return { ok: false, error: "이미지가 너무 큽니다. 6MB 이하로 줄여 주세요." };
  }
  try {
    const apiKey = await getApiKeyOrThrow(userId, "gemini");
    const analysis = await analyzeProductImage(dataUrl, apiKey);
    return { ok: true, analysis };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "분석 실패";
    return { ok: false, error: msg };
  }
}
