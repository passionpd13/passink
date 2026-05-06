"use client";

import { useState, useTransition } from "react";
import { ChevronDown, ChevronUp, Eye, EyeOff, Plus, Search, Trash2 } from "lucide-react";
import { useProfileStore } from "@/lib/store/profile-store";
import { cn } from "@/lib/cn";
import {
  createLink,
  deleteLink,
  moveLink,
  updateLink
} from "@/app/app/profile-link/actions";

export function LinksTab() {
  const draft = useProfileStore((s) => s.draft);
  const upsertLocal = useProfileStore((s) => s.upsertLinkLocal);
  const removeLocal = useProfileStore((s) => s.removeLinkLocal);
  const reorderLocal = useProfileStore((s) => s.reorderLinkLocal);

  const [adding, setAdding] = useState(false);
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const [search, setSearch] = useState("");
  const [, startTransition] = useTransition();

  if (!draft) return null;

  const filtered = draft.links.filter((l) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      l.label.toLowerCase().includes(q) || (l.url ?? "").toLowerCase().includes(q)
    );
  });

  const submitNew = () => {
    if (!label.trim()) return;
    startTransition(() => {
      void createLink({ label: label.trim(), url: url.trim() });
    });
    setLabel("");
    setUrl("");
    setAdding(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-btn bg-gradient-to-b from-brand to-brand-hover px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-card transition hover:shadow-cardHover"
        >
          <Plus className="h-4 w-4" />
          추가하기
        </button>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="링크 제목, URL, 설명 검색..."
            className="w-full rounded-pill bg-bg-subtle py-2.5 pl-10 pr-4 text-[13.5px] outline-none transition focus:bg-white focus:ring-2 focus:ring-brand/30"
          />
        </div>
      </div>

      {adding && (
        <div className="rounded-card border border-line bg-white p-4 shadow-card">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_2fr]">
            <input
              autoFocus
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="제목 (예: 내 인스타그램)"
              className="rounded-btn border border-line px-3 py-2 text-[13.5px] outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="rounded-btn border border-line px-3 py-2 text-[13.5px] outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="rounded-btn px-3 py-1.5 text-[13px] text-ink-soft hover:bg-bg-subtle"
            >
              취소
            </button>
            <button
              type="button"
              onClick={submitNew}
              className="rounded-btn bg-ink px-4 py-1.5 text-[13px] font-semibold text-white hover:bg-ink/90"
            >
              저장
            </button>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="py-16 text-center text-[13.5px] text-ink-mute">
          {draft.links.length === 0
            ? "링크가 없습니다. 위 버튼으로 추가하세요."
            : "검색 결과가 없습니다."}
        </div>
      ) : (
        <ul className="space-y-2">
          {filtered.map((link, i) => (
            <LinkRow
              key={link.id}
              link={link}
              first={i === 0}
              last={i === filtered.length - 1}
              onLocalUpdate={(patch) =>
                upsertLocal({ ...link, ...patch })
              }
              onLocalRemove={() => removeLocal(link.id)}
              onLocalMove={(dir) => reorderLocal(link.id, dir)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function LinkRow({
  link,
  first,
  last,
  onLocalUpdate,
  onLocalRemove,
  onLocalMove
}: {
  link: { id: string; label: string; url: string; isHidden: boolean };
  first: boolean;
  last: boolean;
  onLocalUpdate: (patch: Partial<{ label: string; url: string; isHidden: boolean }>) => void;
  onLocalRemove: () => void;
  onLocalMove: (dir: "up" | "down") => void;
}) {
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState(link.label);
  const [url, setUrl] = useState(link.url);
  const [, startTransition] = useTransition();

  const saveEdit = () => {
    onLocalUpdate({ label, url });
    startTransition(() => {
      void updateLink(link.id, { label, url });
    });
    setEditing(false);
  };

  const toggleHidden = () => {
    const next = !link.isHidden;
    onLocalUpdate({ isHidden: next });
    startTransition(() => {
      void updateLink(link.id, { isHidden: next });
    });
  };

  const remove = () => {
    onLocalRemove();
    startTransition(() => {
      void deleteLink(link.id);
    });
  };

  const move = (dir: "up" | "down") => {
    onLocalMove(dir);
    startTransition(() => {
      void moveLink(link.id, dir);
    });
  };

  return (
    <li
      className={cn(
        "flex items-center gap-3 rounded-card border border-line bg-white p-3 shadow-card transition",
        link.isHidden && "opacity-60"
      )}
    >
      <div className="flex flex-col">
        <button
          type="button"
          disabled={first}
          onClick={() => move("up")}
          className="grid h-5 w-5 place-items-center rounded text-ink-mute hover:bg-bg-subtle disabled:opacity-30"
        >
          <ChevronUp className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          disabled={last}
          onClick={() => move("down")}
          className="grid h-5 w-5 place-items-center rounded text-ink-mute hover:bg-bg-subtle disabled:opacity-30"
        >
          <ChevronDown className="h-3.5 w-3.5" />
        </button>
      </div>

      {editing ? (
        <div className="flex flex-1 flex-col gap-1">
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="제목"
            className="rounded-btn border border-line px-2 py-1.5 text-[13.5px] outline-none focus:border-brand"
          />
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="URL"
            className="rounded-btn border border-line px-2 py-1.5 text-[12.5px] outline-none focus:border-brand"
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="flex-1 cursor-text text-left"
        >
          <div className="text-[14px] font-semibold text-ink">{link.label}</div>
          <div className="truncate text-[12px] text-ink-mute">
            {link.url || "URL이 없습니다"}
          </div>
        </button>
      )}

      <div className="flex items-center gap-1">
        {editing ? (
          <button
            type="button"
            onClick={saveEdit}
            className="rounded-btn bg-ink px-3 py-1.5 text-[12.5px] font-semibold text-white"
          >
            저장
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={toggleHidden}
              aria-label={link.isHidden ? "표시" : "숨김"}
              className="grid h-8 w-8 place-items-center rounded-full text-ink-soft hover:bg-bg-subtle"
            >
              {link.isHidden ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={remove}
              aria-label="삭제"
              className="grid h-8 w-8 place-items-center rounded-full text-ink-soft hover:bg-danger-soft hover:text-danger"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </li>
  );
}
