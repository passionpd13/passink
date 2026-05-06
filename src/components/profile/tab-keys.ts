export type ProfileTabKey =
  | "basic"
  | "links"
  | "design"
  | "business"
  | "stats"
  | "proposals";

export const PROFILE_TABS: { key: ProfileTabKey; label: string }[] = [
  { key: "basic", label: "기본정보" },
  { key: "links", label: "링크" },
  { key: "design", label: "디자인" },
  { key: "business", label: "비즈니스" },
  { key: "stats", label: "통계" },
  { key: "proposals", label: "받은제안" }
];

export function getTabFromParams(value: string | null): ProfileTabKey {
  return (PROFILE_TABS.find((t) => t.key === value)?.key ?? "links") as ProfileTabKey;
}
