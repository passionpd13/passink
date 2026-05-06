// Gemini-based translation for shopping reels.

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

const SYSTEM_INSTRUCTIONS = `너는 한국 쇼핑 릴스/숏폼 카피라이터다.
- 입력은 외국어(주로 중국어/영어) 짧은 영상 대본의 세그먼트 배열이다.
- 각 세그먼트를 자연스러운 한국어 입말로 옮긴다.
- 직역하지 말고, 한국 시청자가 듣고 바로 이해할 수 있는 톤으로 다듬어라.
- 가격·수치·제품명은 그대로 보존하라.
- 한 세그먼트 당 8~25자 사이가 이상적. 너무 길면 줄여라.
- 출력은 JSON 배열 한 개만. 추가 설명 절대 금지.

예시 입력:
[
  {"id":"a","text":"这个设计太聪明了！"},
  {"id":"b","text":"只要9块9，包邮到家"}
]
예시 출력:
[
  {"id":"a","ko":"이 디자인 진짜 똑똑해요!"},
  {"id":"b","ko":"단돈 9.9위안에 무료배송까지!"}
]`;

type Pair = { id: string; text: string };

export async function translateSegments(items: Pair[], apiKey: string): Promise<Map<string, string>> {
  if (!apiKey) throw new Error("GEMINI_NOT_CONFIGURED");
  if (items.length === 0) return new Map();

  const prompt = `${SYSTEM_INSTRUCTIONS}

지금 번역할 세그먼트:
${JSON.stringify(items, null, 2)}

JSON 배열만 반환:`;

  const res = await fetch(`${ENDPOINT}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        responseMimeType: "application/json"
      }
    })
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`GEMINI_HTTP_${res.status}: ${text.slice(0, 300)}`);
  }

  const json = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const raw = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "[]";
  let parsed: { id: string; ko: string }[] = [];
  try {
    parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) parsed = [];
  } catch {
    const m = raw.match(/\[[\s\S]*\]/);
    if (m) {
      try {
        parsed = JSON.parse(m[0]);
      } catch {
        parsed = [];
      }
    }
  }

  const out = new Map<string, string>();
  parsed.forEach((p) => {
    if (p && typeof p.id === "string" && typeof p.ko === "string") {
      out.set(p.id, p.ko.trim());
    }
  });
  return out;
}

export async function autoSegmentScript(
  rawScript: string,
  apiKey: string
): Promise<{ id: string; text: string }[]> {
  if (!apiKey) throw new Error("GEMINI_NOT_CONFIGURED");

  const prompt = `다음 외국어 영상 대본을 한 호흡에 맞는 세그먼트(짧은 발화 단위)로 쪼개라.
- 한 세그먼트 8~25자 정도로.
- 원어 그대로 유지.
- JSON 배열만 반환. 각 항목은 {"id": "seg_<랜덤>", "text": "원문"}.

원본:
${rawScript.slice(0, 4000)}

JSON 배열만:`;

  const res = await fetch(`${ENDPOINT}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.4, responseMimeType: "application/json" }
    })
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`GEMINI_HTTP_${res.status}: ${text.slice(0, 200)}`);
  }
  const json = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const raw = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "[]";
  try {
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) {
      return arr
        .filter((x) => x && typeof x.text === "string")
        .map((x, i) => ({
          id: typeof x.id === "string" ? x.id : `seg_${Date.now()}_${i}`,
          text: x.text
        }));
    }
  } catch {
    /* ignore */
  }
  return [];
}

/** Lightweight ping — used by the settings page to verify the key works. */
export async function pingGemini(apiKey: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!apiKey) return { ok: false, error: "EMPTY_KEY" };
  const res = await fetch(`${ENDPOINT}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: "Reply with the single word: ok" }] }],
      generationConfig: { temperature: 0, maxOutputTokens: 10 }
    })
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    return { ok: false, error: `HTTP_${res.status}: ${text.slice(0, 200)}` };
  }
  return { ok: true };
}
