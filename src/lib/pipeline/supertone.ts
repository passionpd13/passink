// Supertone TTS API.
// Docs: https://supertoneapi.com/
// Endpoint pattern: POST https://supertoneapi.com/v1/text-to-speech/{voice_id}

const HOST = "https://supertoneapi.com";

export async function synthesize(input: {
  voiceId: string;
  text: string;
  language?: "ko" | "en";
  style?: string;
  apiKey: string;
}) {
  if (!input.apiKey) throw new Error("SUPERTONE_NOT_CONFIGURED");
  if (!input.text.trim()) throw new Error("EMPTY_TEXT");

  const res = await fetch(`${HOST}/v1/text-to-speech/${input.voiceId}`, {
    method: "POST",
    headers: {
      "x-sup-api-key": input.apiKey,
      "Content-Type": "application/json",
      Accept: "audio/mpeg"
    },
    body: JSON.stringify({
      text: input.text,
      language: input.language ?? "ko",
      style: input.style ?? "neutral",
      model: "sona_speech_1"
    })
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`SUPERTONE_HTTP_${res.status}: ${text.slice(0, 300)}`);
  }

  const buf = Buffer.from(await res.arrayBuffer());
  const dataUrl = `data:audio/mpeg;base64,${buf.toString("base64")}`;
  return { dataUrl, bytes: buf.length };
}

export async function pingSupertone(apiKey: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!apiKey) return { ok: false, error: "EMPTY_KEY" };
  const res = await fetch(`${HOST}/v1/voices`, {
    headers: { "x-sup-api-key": apiKey }
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    return { ok: false, error: `HTTP_${res.status}: ${text.slice(0, 200)}` };
  }
  return { ok: true };
}
