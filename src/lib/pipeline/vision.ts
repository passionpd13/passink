// Gemini multimodal — analyze a product image for shopping reels sourcing.

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

export type ImageAnalysis = {
  productCategory: string;
  productCategoryKo: string;
  productName: string;
  brand?: string;
  searchQueries: {
    taobao: string;
    "1688": string;
    douyin: string;
    tiktok: string;
  };
  features: string[];
};

const PROMPT = `너는 한국 쇼핑 릴스 크리에이터의 소싱 어시스턴트다.
주어진 상품 이미지를 분석해 각 플랫폼에서 가장 많은 영상이 검색될 만한 키워드를 만든다.

규칙:
- 색상·소재·실루엣 같은 시각 특징을 반영해라.
- 워터마크/배경 텍스트는 무시.
- 브랜드 로고가 명확하면 brand 필드에 적어라. 불확실하면 비워라.
- searchQueries는 각 플랫폼 사용자가 실제로 입력할 만한 자연어 키워드.
  · taobao, 1688: 중국어 (간체), 6~14자
  · douyin: 중국어 (간체), 영상 콘텐츠 발견에 좋게 트렌드/리뷰 단어 포함
  · tiktok: 영어, 5~10단어

JSON만 반환. 추가 설명 금지. 형식:
{
  "productCategory": "running shoes",
  "productCategoryKo": "러닝화",
  "productName": "보라/핑크 그라디언트 솔의 흰색 러닝화",
  "brand": "Li-Ning",
  "searchQueries": {
    "taobao": "李宁 渐变色 跑步鞋 男",
    "1688": "渐变跑鞋 厂家批发",
    "douyin": "渐变跑鞋 测评 男生穿搭",
    "tiktok": "gradient running shoes haul review"
  },
  "features": ["渐变色", "网面", "缓震"]
}`;

function parseDataUrl(dataUrl: string) {
  const m = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/);
  if (!m) throw new Error("BAD_IMAGE");
  return { mimeType: m[1], base64: m[2] };
}

export async function analyzeProductImage(dataUrl: string, apiKey: string): Promise<ImageAnalysis> {
  if (!apiKey) throw new Error("GEMINI_NOT_CONFIGURED");

  const { mimeType, base64 } = parseDataUrl(dataUrl);

  const res = await fetch(`${ENDPOINT}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: PROMPT },
            { inline_data: { mime_type: mimeType, data: base64 } }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.6,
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
  const raw = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";

  let parsed: Partial<ImageAnalysis> = {};
  try {
    parsed = JSON.parse(raw);
  } catch {
    const m = raw.match(/\{[\s\S]*\}/);
    if (m) {
      try {
        parsed = JSON.parse(m[0]);
      } catch {
        /* ignore */
      }
    }
  }

  return {
    productCategory: parsed.productCategory ?? "unknown",
    productCategoryKo: parsed.productCategoryKo ?? "분석 실패",
    productName: parsed.productName ?? "분석된 정보가 없습니다.",
    brand: parsed.brand,
    searchQueries: {
      taobao: parsed.searchQueries?.taobao ?? "",
      "1688": parsed.searchQueries?.["1688"] ?? "",
      douyin: parsed.searchQueries?.douyin ?? "",
      tiktok: parsed.searchQueries?.tiktok ?? ""
    },
    features: Array.isArray(parsed.features) ? parsed.features : []
  };
}
