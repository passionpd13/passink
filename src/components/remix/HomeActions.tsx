"use client";

import { useState, useTransition } from "react";
import { Plus, Search, Upload, Wand2, X } from "lucide-react";
import { createBlankProject } from "@/app/app/remix/actions";

export function HomeActions() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [pending, startTransition] = useTransition();

  const create = () => {
    startTransition(async () => {
      const res = await createBlankProject({ title });
      if (res.ok) {
        setOpen(false);
        setTitle("");
      }
    });
  };

  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
        <input
          type="search"
          placeholder="프로젝트명 검색..."
          className="rounded-btn border border-line bg-white py-2 pl-9 pr-4 text-[13px] outline-none focus:border-violet-300 focus:ring-2 focus:ring-violet-200"
        />
      </div>
      <button
        type="button"
        className="inline-flex items-center gap-1.5 rounded-btn bg-gradient-to-b from-indigo-500 to-blue-500 px-4 py-2 text-[13px] font-bold text-white shadow-card hover:brightness-105"
      >
        <Upload className="h-4 w-4" />
        가져오기
      </button>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-btn bg-gradient-to-b from-pink-500 to-fuchsia-600 px-4 py-2 text-[13px] font-bold text-white shadow-card hover:brightness-105"
      >
        <Wand2 className="h-4 w-4" />
        영상 만들기
      </button>

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <div className="w-full max-w-[420px] rounded-card bg-white p-6 shadow-pop">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-ink">새 프로젝트</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="닫기"
                className="grid h-7 w-7 place-items-center rounded-full text-ink-soft hover:bg-bg-subtle"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-[12.5px] text-ink-mute">
              빈 프로젝트로 시작합니다. 영상찾기 메뉴에서 소스를 가져올 수도 있어요.
            </p>
            <label className="mt-4 block">
              <div className="mb-1 text-[12px] font-medium text-ink-soft">제목</div>
              <input
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && create()}
                placeholder="예: 6월 무선선풍기 리뷰"
                className="w-full rounded-btn border border-line bg-bg-subtle px-3 py-2.5 text-[14px] outline-none focus:border-violet-300 focus:bg-white focus:ring-2 focus:ring-violet-200"
              />
            </label>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-btn px-4 py-2 text-[13px] text-ink-soft hover:bg-bg-subtle"
              >
                취소
              </button>
              <button
                type="button"
                onClick={create}
                disabled={pending}
                className="inline-flex items-center gap-1.5 rounded-btn bg-violet-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
              >
                <Plus className="h-3.5 w-3.5" />
                만들기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
