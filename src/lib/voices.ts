// Supertone-compatible voice catalog. Replace `id` with real Supertone voice IDs
// from https://supertoneapi.com/ when ready. Currently used for UI + as the
// `voice_id` parameter passed to the TTS endpoint.

export type Voice = {
  id: string;
  name: string;
  gender: "F" | "M";
  style: string;
  emoji: string;
  bg: string;
  use: string;
  premium?: boolean;
};

export const VOICES: Voice[] = [
  {
    id: "supertone-suah",
    name: "수아",
    gender: "F",
    style: "친근·발랄",
    emoji: "🎤",
    bg: "bg-pink-100 text-pink-600",
    use: "쇼핑·뷰티"
  },
  {
    id: "supertone-minho",
    name: "민호",
    gender: "M",
    style: "차분·정보",
    emoji: "🎙️",
    bg: "bg-blue-100 text-blue-600",
    use: "테크·리뷰"
  },
  {
    id: "supertone-jiyun",
    name: "지윤",
    gender: "F",
    style: "전문·뉴스",
    emoji: "📰",
    bg: "bg-emerald-100 text-emerald-600",
    use: "건강·정보",
    premium: true
  },
  {
    id: "supertone-dohyun",
    name: "도현",
    gender: "M",
    style: "활기·광고",
    emoji: "📢",
    bg: "bg-amber-100 text-amber-600",
    use: "프로모션"
  },
  {
    id: "supertone-yerin",
    name: "예린",
    gender: "F",
    style: "ASMR·내레이션",
    emoji: "🌙",
    bg: "bg-violet-100 text-violet-600",
    use: "감성 콘텐츠",
    premium: true
  },
  {
    id: "supertone-jaehoon",
    name: "재훈",
    gender: "M",
    style: "캐주얼·리뷰",
    emoji: "🎧",
    bg: "bg-rose-100 text-rose-600",
    use: "일상·리뷰"
  }
];

export function getVoice(id: string | null | undefined): Voice | null {
  if (!id) return null;
  return VOICES.find((v) => v.id === id) ?? null;
}
