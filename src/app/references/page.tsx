"use client";

import { useEffect, useMemo, useState } from "react";
import { Link2, ChevronDown, Send } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { SearchBar } from "@/components/ui/SearchBar";
import { FavoriteChannelsRow, ChannelChip } from "@/components/references/FavoriteChannelsRow";
import { ReferenceCard, ReferenceCardData } from "@/components/references/ReferenceCard";
import { IngestDialog } from "@/components/references/IngestDialog";

type SortKey = "recent" | "views" | "saves" | "duration";

const SORT_LABEL: Record<SortKey, string> = {
  recent: "최근 저장순",
  views: "조회수 순",
  saves: "저장수 순",
  duration: "영상 길이 순"
};

export default function ReferencesPage() {
  const [query, setQuery] = useState("#무선선풍기");
  const [filter, setFilter] = useState<string>("all");
  const [sort, setSort] = useState<SortKey>("recent");
  const [sortOpen, setSortOpen] = useState(false);
  const [ingestOpen, setIngestOpen] = useState(false);

  const [refs, setRefs] = useState<ReferenceCardData[]>([]);
  const [channels, setChannels] = useState<ChannelChip[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const [rRes, cRes] = await Promise.all([
      fetch("/api/references", { cache: "no-store" }),
      fetch("/api/channels?favorite=1", { cache: "no-store" })
    ]);
    const rJson = await rRes.json();
    const cJson = await cRes.json();
    setRefs(rJson.references ?? []);
    setChannels(cJson.channels ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleSelect(id: string) {
    setRefs((prev) =>
      prev.map((r) => (r.id === id ? { ...r, isSelected: !r.isSelected } : r))
    );
    await fetch(`/api/references/${id}/toggle`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ field: "isSelected" })
    });
  }

  async function toggleFavorite(id: string) {
    setRefs((prev) =>
      prev.map((r) => (r.id === id ? { ...r, isFavorite: !r.isFavorite } : r))
    );
    await fetch(`/api/references/${id}/toggle`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ field: "isFavorite" })
    });
  }

  const counts = useMemo(() => {
    const ig = refs.filter((r) => r.platform.toLowerCase() === "ig").length;
    const tt = refs.filter((r) => r.platform.toLowerCase() === "tt").length;
    const fav = refs.filter((r) => r.isFavorite).length;
    const hot = refs.filter((r) => r.views >= 1_000_000).length;
    return { all: refs.length, ig, tt, fav, hot };
  }, [refs]);

  const filtered = useMemo(() => {
    let list = refs;
    if (filter === "ig") list = list.filter((r) => r.platform.toLowerCase() === "ig");
    else if (filter === "tt") list = list.filter((r) => r.platform.toLowerCase() === "tt");
    else if (filter === "fav") list = list.filter((r) => r.isFavorite);
    else if (filter === "unused") list = list.filter((r) => !r.isSelected);
    else if (filter === "hot") list = list.filter((r) => r.views >= 1_000_000);

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (r) =>
          r.channel?.handle.toLowerCase().includes(q) ||
          r.aiTags.toLowerCase().includes(q)
      );
    }

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sort === "views") return b.views - a.views;
      if (sort === "saves") return (b as any).saves - (a as any).saves;
      if (sort === "duration") return b.duration - a.duration;
      return new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime();
    });
    return sorted;
  }, [refs, filter, query, sort]);

  const selectedCount = refs.filter((r) => r.isSelected).length;

  return (
    <div className="mx-auto w-full max-w-[1180px] px-8 py-10">
      <PageHeader
        crumbs={[{ label: "제품" }, { label: "무선 선풍기" }, { label: "레퍼런스" }]}
        title="레퍼런스 라이브러리"
        subtitle={
          <>
            무선 선풍기 · <b className="text-ink">{counts.all}개</b> 수집 ·{" "}
            <b className="text-ink">{selectedCount}개</b> 선택됨
          </>
        }
        right={
          <>
            <Button variant="outline" onClick={() => setIngestOpen(true)}>
              <Link2 className="h-4 w-4" />
              URL 붙여넣기
            </Button>
            <Button variant="dark" disabled={selectedCount === 0}>
              <Send className="h-4 w-4" />
              스크립트로 보내기
            </Button>
          </>
        }
      />

      <div className="mb-6 flex items-center gap-3">
        <SearchBar value={query} onChange={setQuery} placeholder="해시태그 · 계정 · 태그 검색" />
        <div className="relative">
          <button
            onClick={() => setSortOpen((v) => !v)}
            className="flex h-11 w-[180px] items-center justify-between rounded-btn border border-line bg-bg-card px-4 text-[14px] text-ink hover:border-ink/20"
          >
            {SORT_LABEL[sort]}
            <ChevronDown className="h-4 w-4 text-ink-mute" />
          </button>
          {sortOpen && (
            <div className="absolute right-0 top-12 z-10 w-[180px] overflow-hidden rounded-btn border border-line bg-bg-card shadow-pop">
              {(Object.keys(SORT_LABEL) as SortKey[]).map((k) => (
                <button
                  key={k}
                  onClick={() => {
                    setSort(k);
                    setSortOpen(false);
                  }}
                  className="flex w-full items-center px-4 py-2.5 text-left text-[13px] hover:bg-bg-soft"
                >
                  {SORT_LABEL[k]}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mb-6">
        <FavoriteChannelsRow channels={channels} newCount={channels.filter((c) => c.hasNew).length} />
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Chip active={filter === "all"} onClick={() => setFilter("all")}>
          전체 {counts.all}
        </Chip>
        <Chip active={filter === "ig"} onClick={() => setFilter("ig")}>
          인스타 {counts.ig}
        </Chip>
        <Chip active={filter === "tt"} onClick={() => setFilter("tt")}>
          틱톡 {counts.tt}
        </Chip>
        <Chip active={filter === "fav"} onClick={() => setFilter("fav")}>
          즐겨찾기 {counts.fav}
        </Chip>
        <Chip active={filter === "unused"} onClick={() => setFilter("unused")}>
          미사용
        </Chip>
        <Chip active={filter === "hot"} onClick={() => setFilter("hot")}>
          고조회 {counts.hot}
        </Chip>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-[340px] animate-pulse rounded-card bg-bg-card" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-card border border-dashed border-line bg-bg-card px-8 py-16 text-center">
          <p className="text-[15px] font-semibold">아직 수집된 레퍼런스가 없어요</p>
          <p className="mt-1 text-[13px] text-ink-mute">
            우측 상단 <b>URL 붙여넣기</b>로 시작해 보세요.
          </p>
          <div className="mt-5">
            <Button variant="dark" onClick={() => setIngestOpen(true)}>
              <Link2 className="h-4 w-4" />
              URL 붙여넣기
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => (
            <ReferenceCard
              key={r.id}
              ref={r}
              onToggleSelect={toggleSelect}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      )}

      <IngestDialog
        open={ingestOpen}
        onClose={() => setIngestOpen(false)}
        onDone={load}
      />
    </div>
  );
}
