import { Send } from "lucide-react";
import type { Segment } from "@/lib/pipeline/types";

export function ExportPanel({
  segments
}: {
  segments: Segment[];
}) {
  const ready = segments.filter((s) => s.audioStatus === "done").length;
  const total = segments.length;
  const ratio = total > 0 ? Math.round((ready / total) * 100) : 0;

  return (
    <section className="rounded-card border border-line bg-white p-5 shadow-card">
      <h3 className="flex items-center gap-2 text-[14px] font-bold text-ink">
        <Send className="h-4 w-4 text-violet-500" />
        내보내기
      </h3>
      <p className="mt-1 text-[12px] text-ink-mute">
        모든 세그먼트가 더빙되면 영상과 함께 합쳐 mp4로 저장합니다.
      </p>

      <div className="mt-4">
        <div className="flex items-center justify-between text-[11.5px]">
          <span className="text-ink-soft">더빙 진행률</span>
          <span className="font-bold text-ink">
            {ready} / {total} ({ratio}%)
          </span>
        </div>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-bg-subtle">
          <div
            className="h-full rounded-full bg-violet-500 transition-all"
            style={{ width: `${ratio}%` }}
          />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Field label="해상도" value="1080x1920 (9:16)" />
        <Field label="포맷" value="MP4 / H.264" />
        <Field label="자막" value="자동 삽입" />
      </div>

      <button
        type="button"
        disabled
        className="mt-4 w-full rounded-btn bg-bg-subtle py-3 text-[13px] font-bold text-ink-mute"
      >
        영상 합성 (다음 Sprint에서 지원)
      </button>
    </section>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-btn border border-line bg-bg-subtle/50 p-2.5 text-[12px]">
      <div className="text-ink-mute">{label}</div>
      <div className="mt-0.5 font-semibold text-ink">{value}</div>
    </div>
  );
}
