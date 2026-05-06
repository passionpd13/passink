import { Eraser, FileVideo, KeyRound, Settings as SettingsIcon, Subtitles } from "lucide-react";
import { hasApiKey } from "@/lib/api-keys";
import { requireUserId } from "@/lib/session";
import { ApiKeyCard } from "@/components/remix/settings/ApiKeyCard";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const userId = await requireUserId();
  const [gemini, supertone] = await Promise.all([
    hasApiKey(userId, "gemini"),
    hasApiKey(userId, "supertone")
  ]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="flex items-center gap-2 text-[22px] font-bold tracking-tight text-ink">
          <SettingsIcon className="h-5 w-5 text-violet-500" />
          리믹스 설정
        </h1>
        <p className="mt-1 text-[13px] text-ink-mute">
          AI 통합 키와 내보내기 기본값을 한 곳에서 관리하세요.
        </p>
      </header>

      <div>
        <div className="mb-3 flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-violet-500" />
          <h2 className="text-[14px] font-bold text-ink">AI 통합 키</h2>
        </div>
        <p className="mb-4 text-[12.5px] text-ink-mute">
          여기서 입력한 키는 본인 계정에만 저장되며 모든 리믹스 기능에서 자동으로 사용됩니다.
        </p>
        <div className="space-y-4">
          <ApiKeyCard
            provider="gemini"
            title="Gemini API 키"
            description="대본 자동 분할, 한국어 번역, 이미지 분석에 사용합니다."
            helpHref="https://aistudio.google.com/app/apikey"
            helpLabel="Google AI Studio에서 무료 발급받기"
            placeholder="AIzaSy..."
            configured={gemini.configured}
            source={gemini.source}
            masked={gemini.masked}
          />
          <ApiKeyCard
            provider="supertone"
            title="Supertone API 키"
            description="한국어 AI 더빙(TTS)에 사용합니다."
            helpHref="https://supertoneapi.com/"
            helpLabel="Supertone API 키 발급받기"
            placeholder="sup-..."
            configured={supertone.configured}
            source={supertone.source}
            masked={supertone.masked}
          />
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center gap-2">
          <FileVideo className="h-4 w-4 text-violet-500" />
          <h2 className="text-[14px] font-bold text-ink">기본 출력 설정</h2>
        </div>
        <div className="space-y-4">
          <Stub
            icon={<FileVideo className="h-4 w-4" />}
            title="기본 출력 포맷"
            desc="모든 신규 프로젝트가 기본으로 저장될 형식입니다."
            control={
              <select className="rounded-btn border border-line bg-white px-3 py-2 text-[12.5px]">
                <option>9:16 / 1080p / mp4</option>
                <option>9:16 / 720p / mp4</option>
                <option>1:1 / 1080p / mp4</option>
              </select>
            }
          />
          <Stub
            icon={<Eraser className="h-4 w-4" />}
            title="외국어 자막/워터마크 자동 지우기"
            desc="원본 영상의 중국어 자막과 플랫폼 워터마크를 자동으로 제거합니다."
            control={<DummyToggle defaultOn />}
          />
          <Stub
            icon={<Subtitles className="h-4 w-4" />}
            title="한국어 자막 자동 삽입"
            desc="번역된 대본을 화면 아래쪽에 자동으로 표시합니다."
            control={<DummyToggle defaultOn />}
          />
        </div>
      </div>
    </div>
  );
}

function Stub({
  icon,
  title,
  desc,
  control
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  control: React.ReactNode;
}) {
  return (
    <section className="rounded-card border border-line bg-white p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-violet-100 text-violet-600">
            {icon}
          </span>
          <div>
            <div className="text-[14px] font-bold text-ink">{title}</div>
            <p className="mt-0.5 text-[12.5px] text-ink-mute">{desc}</p>
          </div>
        </div>
        <div className="shrink-0">{control}</div>
      </div>
    </section>
  );
}

function DummyToggle({ defaultOn = false }: { defaultOn?: boolean }) {
  return (
    <span
      className={`inline-flex h-6 w-11 items-center rounded-pill p-0.5 ${
        defaultOn ? "justify-end bg-violet-500" : "justify-start bg-line"
      }`}
    >
      <span className="h-5 w-5 rounded-full bg-white shadow-card" />
    </span>
  );
}
