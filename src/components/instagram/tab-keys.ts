export type IgTabKey = "dashboard" | "auto" | "campaign" | "raffle" | "performance";

export const IG_TABS: { key: IgTabKey; label: string }[] = [
  { key: "dashboard", label: "대시보드" },
  { key: "auto", label: "DM 자동응답" },
  { key: "campaign", label: "단체발송" },
  { key: "raffle", label: "댓글추첨" },
  { key: "performance", label: "성과 조회" }
];

export function getIgTab(value: string | null | undefined): IgTabKey {
  return (IG_TABS.find((t) => t.key === value)?.key ?? "dashboard") as IgTabKey;
}
