import { Coins } from "lucide-react";

export function RevenueTab() {
  return (
    <div className="mx-auto mt-10 max-w-[1000px]">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat label="이번 달 클릭" value="0" />
        <Stat label="이번 달 주문" value="0" />
        <Stat label="이번 달 예상 수수료" value="0원" />
      </div>

      <div className="mt-6 rounded-card border border-dashed border-line py-16 text-center">
        <Coins className="mx-auto mb-3 h-7 w-7 text-amber-500" />
        <div className="text-[14px] font-semibold text-ink">수익 데이터 동기화 준비 중</div>
        <p className="mt-1 text-[12.5px] text-ink-mute">
          쿠팡 파트너스 OpenAPI는 클릭/주문 통계는 어드민에서 직접 조회해야 합니다.
          <br />
          정산 데이터 직접 입력 + CSV 가져오기를 곧 지원합니다.
        </p>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-card border border-line bg-white p-5 shadow-card">
      <div className="text-[12.5px] text-ink-soft">{label}</div>
      <div className="mt-1 text-[28px] font-bold text-ink">{value}</div>
    </div>
  );
}
