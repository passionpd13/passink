export type ThemePreset = {
  key: string;
  label: string;
  bgColor: string;
  textColor: string;
  buttonStyle: "rounded" | "pill" | "outline" | "shadow";
  isDark: boolean;
  locked: boolean;
  swatch: { bg: string; bar: string; accent?: string };
};

export const THEME_PRESETS: ThemePreset[] = [
  {
    key: "modern",
    label: "기본 모던",
    bgColor: "#F1F5F9",
    textColor: "#0F172A",
    buttonStyle: "rounded",
    isDark: false,
    locked: false,
    swatch: { bg: "#F1F5F9", bar: "#CBD5E1" }
  },
  {
    key: "dark",
    label: "다크 모드",
    bgColor: "#0F172A",
    textColor: "#FFFFFF",
    buttonStyle: "rounded",
    isDark: true,
    locked: false,
    swatch: { bg: "#0F172A", bar: "#475569" }
  },
  {
    key: "minimal",
    label: "미니멀 화이트",
    bgColor: "#FFFFFF",
    textColor: "#0F172A",
    buttonStyle: "outline",
    isDark: false,
    locked: false,
    swatch: { bg: "#FFFFFF", bar: "#E5E7EB" }
  },
  {
    key: "glass-ice",
    label: "글래스 얼음",
    bgColor: "#E0F2FE",
    textColor: "#0F172A",
    buttonStyle: "shadow",
    isDark: false,
    locked: true,
    swatch: { bg: "#E0F2FE", bar: "#BAE6FD" }
  },
  {
    key: "sunset",
    label: "노을 그라데이션",
    bgColor: "#FED7AA",
    textColor: "#7C2D12",
    buttonStyle: "pill",
    isDark: false,
    locked: true,
    swatch: { bg: "#FDBA74", bar: "#FB923C" }
  },
  {
    key: "cyber-neon",
    label: "사이버 네온",
    bgColor: "#0B1020",
    textColor: "#A5F3FC",
    buttonStyle: "outline",
    isDark: true,
    locked: true,
    swatch: { bg: "#0B1020", bar: "#22D3EE", accent: "#F472B6" }
  },
  {
    key: "neo-brutal",
    label: "네오 브루탈",
    bgColor: "#FDE68A",
    textColor: "#1F2937",
    buttonStyle: "shadow",
    isDark: false,
    locked: true,
    swatch: { bg: "#FDE68A", bar: "#F87171" }
  },
  {
    key: "magazine",
    label: "매거진",
    bgColor: "#F5F5F4",
    textColor: "#111827",
    buttonStyle: "rounded",
    isDark: false,
    locked: true,
    swatch: { bg: "#F5F5F4", bar: "#1F2937" }
  },
  {
    key: "organic",
    label: "오가닉",
    bgColor: "#ECFDF5",
    textColor: "#064E3B",
    buttonStyle: "pill",
    isDark: false,
    locked: true,
    swatch: { bg: "#ECFDF5", bar: "#34D399" }
  },
  {
    key: "holo-aurora",
    label: "홀로 오로라",
    bgColor: "#C7D2FE",
    textColor: "#1E1B4B",
    buttonStyle: "shadow",
    isDark: false,
    locked: true,
    swatch: { bg: "linear-gradient(135deg,#FBCFE8,#C7D2FE,#A5F3FC)", bar: "#FFFFFF" }
  },
  {
    key: "retro-pixel",
    label: "레트로 픽셀",
    bgColor: "#0D9488",
    textColor: "#FFFFFF",
    buttonStyle: "rounded",
    isDark: true,
    locked: true,
    swatch: { bg: "#0D9488", bar: "#FFFFFF" }
  },
  {
    key: "luxury-gold",
    label: "럭셔리 골드",
    bgColor: "#1F2937",
    textColor: "#FBBF24",
    buttonStyle: "outline",
    isDark: true,
    locked: true,
    swatch: { bg: "#1F2937", bar: "#FBBF24" }
  }
];

export function getThemeByKey(key: string): ThemePreset {
  return THEME_PRESETS.find((t) => t.key === key) ?? THEME_PRESETS[0];
}

export const PROPOSAL_CATEGORIES = [
  "뷰티",
  "패션",
  "푸드·맛집",
  "홈·인테리어",
  "육아·키즈",
  "테크·IT",
  "여행·숙박",
  "스포츠·건강",
  "서평·교육",
  "반려동물"
];
