"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Chip";
import { PlatformBadge } from "@/components/ui/PlatformBadge";
import { Plus, ExternalLink, Loader2 } from "lucide-react";
import { formatCount } from "@/lib/format";

type Channel = {
  id: string;
  platform: string;
  handle: string;
  followers: number;
  avgViews: number;
  color: string;
  initials: string;
  referenceCount: number;
  isFavorite: boolean;
};

export default function ChannelsPage() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [newHandle, setNewHandle] = useState("");
  const [newPlatform, setNewPlatform] = useState<"ig" | "tt">("ig");

  async function load() {
    setLoading(true);
    const r = await fetch("/api/channels?favorite=1", { cache: "no-store" });
    const j = await r.json();
    setChannels(j.channels ?? []);
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, []);

  async function add() {
    if (!newHandle.trim()) return;
    setAdding(true);
    await fetch("/api/channels", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ platform: newPlatform, handle: newHandle.replace(/^@/, "") })
    });
    setNewHandle("");
    setAdding(false);
    load();
  }

  return (
    <div className="mx-auto w-full max-w-[1180px] px-8 py-10">
      <PageHeader
        title="즐겨찾기 채널"
        subtitle={
          <>
            팔로우 중인 레퍼런스 계정 <b className="text-ink">{channels.length}</b>개
          </>
        }
      />

      <div className="mb-6 flex gap-2 rounded-card border border-line bg-bg-card p-3 shadow-card">
        <div className="flex overflow-hidden rounded-btn border border-line">
          <button
            onClick={() => setNewPlatform("ig")}
            className={`px-3 py-2 text-[12px] font-semibold ${newPlatform === "ig" ? "bg-ink text-white" : "bg-bg-soft text-ink-soft"}`}
          >
            IG
          </button>
          <button
            onClick={() => setNewPlatform("tt")}
            className={`px-3 py-2 text-[12px] font-semibold ${newPlatform === "tt" ? "bg-ink text-white" : "bg-bg-soft text-ink-soft"}`}
          >
            TT
          </button>
        </div>
        <input
          value={newHandle}
          onChange={(e) => setNewHandle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="@계정명 또는 프로필 URL"
          className="flex-1 bg-transparent px-3 text-[14px] focus:outline-none"
        />
        <Button variant="dark" onClick={add} disabled={adding || !newHandle.trim()}>
          {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          채널 추가
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-[148px] animate-pulse rounded-card bg-bg-card" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {channels.map((c) => (
            <div
              key={c.id}
              className="rounded-card border border-line bg-bg-card p-5 shadow-card transition hover:shadow-pop"
            >
              <div className="flex items-center gap-4">
                <span
                  className="grid h-14 w-14 place-items-center rounded-full text-[14px] font-bold text-ink"
                  style={{ background: c.color }}
                >
                  {c.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <PlatformBadge platform={c.platform} />
                    <div className="truncate text-[15px] font-semibold">@{c.handle}</div>
                  </div>
                  <div className="mt-1 text-[12px] text-ink-mute">
                    팔로워 {formatCount(c.followers)} · 평균 조회 {formatCount(c.avgViews)}
                  </div>
                </div>
                <a
                  href={`https://www.${c.platform === "tt" ? "tiktok" : "instagram"}.com/${c.platform === "tt" ? "@" : ""}${c.handle}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-ink-mute hover:text-ink"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                <StatBox label="수집 릴스" value={`${c.referenceCount}`} />
                <StatBox label="평균 훅 강도" value={`${60 + ((c.followers / 1_000_000) * 3) | 0}`} />
                <StatBox label="주간 업로드" value={`${2 + (c.referenceCount % 5)}회`} />
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                <Tag>최다 훅: 질문형</Tag>
                <Tag>평균 길이: 22s</Tag>
                <Tag>업로드: 저녁</Tag>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-btn border border-line bg-bg-soft px-3 py-2.5">
      <div className="text-[11px] text-ink-mute">{label}</div>
      <div className="mt-0.5 text-[15px] font-bold tracking-tight">{value}</div>
    </div>
  );
}
