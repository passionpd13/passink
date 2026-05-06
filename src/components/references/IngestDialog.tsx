"use client";

import { useState } from "react";
import { X, Link2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function IngestDialog({
  open,
  onClose,
  onDone
}: {
  open: boolean;
  onClose: () => void;
  onDone: () => void;
}) {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ added: number; failed: number } | null>(null);

  if (!open) return null;

  async function submit() {
    const urls = value
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (urls.length === 0) return;
    setBusy(true);
    setResult(null);
    try {
      const res = await fetch("/api/references/ingest", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ urls })
      });
      const json = await res.json();
      setResult({ added: json.added ?? 0, failed: json.failed ?? 0 });
      if ((json.added ?? 0) > 0) onDone();
    } catch {
      setResult({ added: 0, failed: urls.length });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/20 p-4 backdrop-blur-sm">
      <div className="w-full max-w-[560px] overflow-hidden rounded-card bg-bg-card shadow-pop">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-2 text-[15px] font-semibold">
            <Link2 className="h-4 w-4 text-brand" />
            URL 붙여넣기
          </div>
          <button onClick={onClose} className="text-ink-mute hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          <p className="mb-3 text-[13px] text-ink-soft">
            틱톡 / 인스타그램 URL을 한 줄에 하나씩, 또는 쉼표로 구분해 여러 개를 붙여넣어주세요.
          </p>
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            rows={6}
            placeholder={`https://www.tiktok.com/@user/video/123...\nhttps://www.instagram.com/reel/abc...`}
            className="w-full resize-none rounded-btn border border-line bg-bg-soft p-3 text-[13px] font-mono text-ink placeholder:text-ink-mute focus:border-ink/30 focus:outline-none"
          />

          {result && (
            <div className="mt-3 rounded-btn border border-line bg-bg-soft px-3 py-2 text-[12px] text-ink-soft">
              추가됨 <b className="text-brand">{result.added}</b> · 실패{" "}
              <b className="text-ink">{result.failed}</b>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-line bg-bg-soft px-5 py-3">
          <Button variant="ghost" onClick={onClose}>
            닫기
          </Button>
          <Button variant="dark" onClick={submit} disabled={busy || !value.trim()}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            수집 시작
          </Button>
        </div>
      </div>
    </div>
  );
}
