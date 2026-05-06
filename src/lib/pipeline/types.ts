export type Segment = {
  id: string;
  start: number; // seconds
  end: number;
  original: string;
  korean: string;
  audioUrl: string | null; // data:audio/mp3;base64,... or external URL
  audioStatus: "idle" | "running" | "done" | "failed";
  error?: string | null;
};

export type StageState = {
  status: "idle" | "running" | "done" | "failed";
  startedAt?: string;
  finishedAt?: string;
  error?: string;
};

export type Pipeline = {
  prepare?: StageState;
  translate?: StageState;
  voice?: StageState;
  synthesize?: StageState;
  export?: StageState;
};

export function parseSegments(json: string): Segment[] {
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? (v as Segment[]) : [];
  } catch {
    return [];
  }
}

export function parsePipeline(json: string): Pipeline {
  try {
    const v = JSON.parse(json);
    return v && typeof v === "object" ? (v as Pipeline) : {};
  } catch {
    return {};
  }
}

export function makeSegmentId() {
  return `seg_${Math.random().toString(36).slice(2, 10)}`;
}
