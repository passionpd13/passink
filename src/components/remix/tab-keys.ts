export type RemixTabKey = "home" | "find" | "voices" | "settings";

export const REMIX_TABS: { key: RemixTabKey; label: string; href: string }[] = [
  { key: "home", label: "홈", href: "/app/remix" },
  { key: "find", label: "영상찾기", href: "/app/remix/find" },
  { key: "voices", label: "성우 관리", href: "/app/remix/voices" },
  { key: "settings", label: "설정", href: "/app/remix/settings" }
];
