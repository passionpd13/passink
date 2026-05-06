export type CoupangTabKey = "search" | "builder" | "revenue";

export const COUPANG_TABS: { key: CoupangTabKey; label: string }[] = [
  { key: "search", label: "상품 검색" },
  { key: "builder", label: "상품 URL 만들기" },
  { key: "revenue", label: "수익 확인" }
];

export function getCoupangTab(value: string | null | undefined): CoupangTabKey {
  return (COUPANG_TABS.find((t) => t.key === value)?.key ?? "search") as CoupangTabKey;
}
