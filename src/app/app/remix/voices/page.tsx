import { Mic2, Sparkles } from "lucide-react";

const SAMPLE_VOICES = [
  { id: "v1", name: "수아", gender: "여", style: "친근·발랄", emoji: "🎤", color: "bg-pink-100 text-pink-600" },
  { id: "v2", name: "민호", gender: "남", style: "차분·정보", emoji: "🎙️", color: "bg-blue-100 text-blue-600" },
  { id: "v3", name: "지윤", gender: "여", style: "전문·뉴스", emoji: "📰", color: "bg-emerald-100 text-emerald-600" },
  { id: "v4", name: "도현", gender: "남", style: "활기·광고", emoji: "📢", color: "bg-amber-100 text-amber-600" },
  { id: "v5", name: "예린", gender: "여", style: "ASMR·내레이션", emoji: "🌙", color: "bg-violet-100 text-violet-600" },
  { id: "v6", name: "재훈", gender: "남", style: "캐주얼·리뷰", emoji: "🎧", color: "bg-rose-100 text-rose-600" }
];

export default function VoicesPage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-[22px] font-bold tracking-tight text-ink">
            <Mic2 className="h-5 w-5 text-violet-500" />
            성우 관리
          </h1>
          <p className="mt-1 text-[13px] text-ink-mute">
            영상 더빙에 사용할 AI 성우를 미리 듣고 즐겨찾기에 추가하세요.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-btn bg-violet-600 px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-violet-700"
        >
          <Sparkles className="h-4 w-4" />
          새 성우 가져오기
        </button>
      </header>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {SAMPLE_VOICES.map((v) => (
          <div
            key={v.id}
            className="rounded-card border border-line bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-cardHover"
          >
            <span className={`grid h-10 w-10 place-items-center rounded-full text-lg ${v.color}`}>
              {v.emoji}
            </span>
            <div className="mt-3 flex items-center gap-2">
              <span className="text-[15px] font-bold text-ink">{v.name}</span>
              <span className="rounded-pill bg-bg-subtle px-2 py-0.5 text-[10px] text-ink-soft">
                {v.gender}
              </span>
            </div>
            <p className="mt-0.5 text-[12px] text-ink-mute">{v.style}</p>
            <button
              type="button"
              className="mt-3 w-full rounded-btn bg-bg-subtle py-1.5 text-[12px] font-semibold text-ink-soft hover:bg-violet-50 hover:text-violet-700"
            >
              ▶ 미리 듣기
            </button>
          </div>
        ))}
      </div>

      <p className="text-center text-[12px] text-ink-mute">
        실제 음성 합성은 다음 Sprint에서 연동됩니다.
      </p>
    </div>
  );
}
