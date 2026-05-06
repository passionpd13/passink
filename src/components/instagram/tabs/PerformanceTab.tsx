import { CheckCircle2, MessageCircle, MousePointerClick, Send } from "lucide-react";

export function PerformanceTab({
  totals
}: {
  totals: { sent: number; delivered: number; replied: number; clicked: number };
}) {
  const cards = [
    {
      label: "발송",
      value: totals.sent,
      icon: <Send className="h-4 w-4 text-blue-500" />
    },
    {
      label: "도달",
      value: totals.delivered,
      icon: <CheckCircle2 className="h-4 w-4 text-emerald-500" />
    },
    {
      label: "응답",
      value: totals.replied,
      icon: <MessageCircle className="h-4 w-4 text-violet-500" />
    },
    {
      label: "클릭",
      value: totals.clicked,
      icon: <MousePointerClick className="h-4 w-4 text-amber-500" />
    }
  ];
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-card border border-line bg-white p-4 shadow-card"
          >
            <div className="flex items-center gap-1.5 text-[12px] text-ink-soft">
              {c.icon}
              {c.label}
            </div>
            <div className="mt-1 text-[26px] font-bold text-ink">
              {c.value.toLocaleString()}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-card border border-dashed border-line py-16 text-center">
        <div className="text-[14px] font-semibold text-ink">상세 성과 그래프</div>
        <p className="mt-1 text-[12.5px] text-ink-mute">
          캠페인별 발송 → 도달 → 응답 퍼널과 시간대별 응답률을 곧 만나보실 수 있어요.
        </p>
      </div>
    </div>
  );
}
