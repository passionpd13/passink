import { Bot, LineChart, Ticket } from "lucide-react";
import { ConnectionGate } from "../ConnectionGate";

export function DashboardTab({ connected }: { connected: boolean }) {
  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-card border border-line bg-white p-6 shadow-card">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-1 rounded-sm bg-violet-500" />
              <h3 className="text-[14px] font-bold text-ink">나의 성장 기록</h3>
            </div>
            <p className="mt-1 text-[12.5px] text-ink-soft">
              Passink 연동 후, 매일 발송된 DM이 내 팔로워 성장에 어떤 영향을 주는지 확인하세요.
            </p>
            <span className="mt-2 inline-block rounded-pill bg-success-soft px-2.5 py-0.5 text-[11.5px] font-semibold text-success">
              전일 대비 팔로워 +24명
            </span>
          </div>

          <div className="inline-flex rounded-pill bg-bg-subtle p-0.5 text-[11.5px] font-medium">
            {["7일", "30일", "90일"].map((p, i) => (
              <button
                key={p}
                type="button"
                className={`rounded-pill px-2.5 py-1 transition ${
                  i === 1 ? "bg-white text-ink shadow-sm" : "text-ink-mute"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <GrowthChart />

        {!connected && <ConnectionGate />}
      </section>

      <section>
        <div className="mb-3 flex items-center gap-2">
          <span className="h-3 w-1 rounded-sm bg-pink-500" />
          <h3 className="text-[14px] font-bold text-ink">인스타 200% 활용하기</h3>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <FeatureCard
            icon={<Bot className="h-5 w-5" />}
            iconBg="bg-pink-100 text-pink-500"
            title="자동응답 만들기"
            desc="자동 응답부터 리타겟팅 전송까지 다단계로 작동하는 캠페인을 설정합니다."
          />
          <FeatureCard
            icon={<Ticket className="h-5 w-5" />}
            iconBg="bg-amber-100 text-amber-500"
            title="이벤트 당첨자 추첨"
            desc="참여 댓글을 모아 키워드 조건 등에 맞게 클릭 한 번으로 공정하게 추첨합니다."
          />
          <FeatureCard
            icon={<LineChart className="h-5 w-5" />}
            iconBg="bg-blue-100 text-blue-500"
            title="발송 및 성과 내역 조회"
            desc="스마트 알고리즘으로 발송된 모든 DM 내역과 성공률을 직관적으로 확인합니다."
          />
        </div>
      </section>
    </div>
  );
}

function FeatureCard({
  icon,
  iconBg,
  title,
  desc
}: {
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="rounded-card border border-line bg-white p-4 shadow-card transition hover:shadow-cardHover">
      <span className={`grid h-9 w-9 place-items-center rounded-lg ${iconBg}`}>
        {icon}
      </span>
      <div className="mt-3 text-[14px] font-bold text-ink">{title}</div>
      <p className="mt-1 text-[12px] text-ink-mute">{desc}</p>
    </div>
  );
}

function GrowthChart() {
  // mock data: 30 days
  const N = 30;
  const sent = Array.from({ length: N }, (_, i) =>
    Math.round(400 + 1100 * Math.abs(Math.sin(i * 0.7 + 1.2)))
  );
  const followers = Array.from({ length: N }, (_, i) => 1280 + i * 13);

  const W = 800;
  const H = 220;
  const PAD_X = 30;
  const PAD_Y = 20;

  const maxSent = Math.max(...sent);
  const maxFol = Math.max(...followers);
  const minFol = Math.min(...followers);

  const barW = (W - PAD_X * 2) / N - 4;
  const xFor = (i: number) => PAD_X + i * ((W - PAD_X * 2) / N) + 2;
  const folY = (v: number) =>
    PAD_Y + ((maxFol - v) / Math.max(1, maxFol - minFol)) * (H - PAD_Y * 2);

  const linePath = followers
    .map((v, i) => `${i === 0 ? "M" : "L"} ${xFor(i) + barW / 2} ${folY(v)}`)
    .join(" ");

  return (
    <div className="mt-4 w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-[220px] w-full">
        <line x1={PAD_X} y1={H - PAD_Y} x2={W - PAD_X} y2={H - PAD_Y} stroke="#E5E7EB" />
        {sent.map((v, i) => {
          const h = ((v / maxSent) * (H - PAD_Y * 2)) | 0;
          return (
            <rect
              key={i}
              x={xFor(i)}
              y={H - PAD_Y - h}
              width={barW}
              height={h}
              rx={2}
              fill="#BFDBFE"
              opacity={0.85}
            />
          );
        })}
        <path d={linePath} stroke="#A78BFA" strokeWidth={2} fill="none" />
        {followers.map((v, i) => (
          <circle key={i} cx={xFor(i) + barW / 2} cy={folY(v)} r={2.4} fill="#A78BFA" />
        ))}
      </svg>
    </div>
  );
}
