import { Inbox } from "lucide-react";

export function ProposalsTab() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-bg-subtle text-ink-soft">
        <Inbox className="h-6 w-6" />
      </div>
      <div className="text-[15px] font-semibold text-ink">받은 제안</div>
      <p className="mt-1 max-w-sm text-[13px] text-ink-mute">
        프로필을 본 브랜드의 협업·공구 메시지가 이곳에 모입니다.
      </p>
      <span className="mt-4 rounded-pill bg-bg-subtle px-3 py-1 text-[11px] font-medium text-ink-mute">
        곧 만나요
      </span>
    </div>
  );
}
