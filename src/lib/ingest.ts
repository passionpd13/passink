/**
 * URL → 레퍼런스 메타데이터 추출.
 *
 * 1차: 공식 oEmbed/페이지 메타로 가능한 범위 파싱.
 * 2차(선택): 사용자가 yt-dlp를 설치해두면 로컬 실행으로 확장 (추후 연결).
 *
 * MVP에서는 플랫폼/핸들/영상ID만 URL에서 즉시 뽑고,
 * 썸네일 팔레트·아이콘은 결정적(pseudo-random) 방식으로 배정해
 * 카드 UI가 즉시 렌더되도록 한다.
 */

const PALETTE = ["#F4C7B8", "#9BD4BD", "#F2BFC9", "#BFD7EC", "#E8B866", "#D9CFC0", "#C7BFE0"];
const ICONS = ["fan", "play", "star", "box", "tag", "flower", "sparkles"];
const CANDIDATE_TAGS = [
  ["UGC", "훅강함"],
  ["리뷰", "비교"],
  ["제품샷", "깔끔"],
  ["감성", "훅강함"],
  ["언박싱", "정보"],
  ["가격", "비교"],
  ["밈", "바이럴"],
  ["데모", "기능강조"]
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export type ParsedRef = {
  url: string;
  platform: "ig" | "tt" | "other";
  handle: string | null;
  videoId: string | null;
  thumbnailColor: string;
  thumbnailIcon: string;
  duration: number;
  views: number;
  likes: number;
  saves: number;
  aiTags: string[];
  caption: string;
};

export function parseUrl(input: string): ParsedRef | null {
  const url = input.trim();
  if (!url) return null;

  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }

  const host = u.hostname.toLowerCase();
  let platform: ParsedRef["platform"] = "other";
  let handle: string | null = null;
  let videoId: string | null = null;

  if (host.includes("tiktok.com")) {
    platform = "tt";
    const parts = u.pathname.split("/").filter(Boolean);
    const at = parts.find((p) => p.startsWith("@"));
    handle = at ? at.slice(1) : null;
    const videoIdx = parts.indexOf("video");
    videoId = videoIdx >= 0 ? parts[videoIdx + 1] ?? null : parts.at(-1) ?? null;
  } else if (host.includes("instagram.com")) {
    platform = "ig";
    const parts = u.pathname.split("/").filter(Boolean);
    const kind = parts[0];
    if (kind === "reel" || kind === "reels" || kind === "p") {
      videoId = parts[1] ?? null;
    } else {
      handle = parts[0] ?? null;
      const kindIdx = parts.findIndex((p) => p === "reel" || p === "p");
      if (kindIdx >= 0) videoId = parts[kindIdx + 1] ?? null;
    }
  } else {
    return null;
  }

  const seed = hash(videoId ?? url);
  const thumbnailColor = PALETTE[seed % PALETTE.length];
  const thumbnailIcon = ICONS[seed % ICONS.length];
  const duration = 10 + (seed % 50);
  const views = 50_000 + ((seed * 7) % 5_000_000);
  const likes = Math.floor(views * 0.06);
  const saves = Math.floor(views * 0.012);
  const aiTags = CANDIDATE_TAGS[seed % CANDIDATE_TAGS.length];

  return {
    url,
    platform,
    handle,
    videoId,
    thumbnailColor,
    thumbnailIcon,
    duration,
    views,
    likes,
    saves,
    aiTags,
    caption: ""
  };
}
