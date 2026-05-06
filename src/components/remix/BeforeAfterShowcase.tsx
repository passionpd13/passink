"use client";

import { useRef, useState } from "react";
import { ChevronsLeftRight } from "lucide-react";

export function BeforeAfterShowcase() {
  const [pos, setPos] = useState(50);
  const ref = useRef<HTMLDivElement>(null);

  const onDrag = (clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.max(0, Math.min(100, next)));
  };

  const onMouse = (e: React.MouseEvent) => {
    if (e.buttons !== 1) return;
    onDrag(e.clientX);
  };

  return (
    <section className="rounded-card border border-line bg-gradient-to-b from-violet-50 to-white p-8 shadow-card">
      <h2 className="text-center text-[20px] font-bold tracking-tight text-ink">
        <span className="text-violet-600">Passink Remix</span>의 놀라운 변화를 확인해보세요
      </h2>
      <p className="mt-2 text-center text-[12.5px] text-ink-soft">
        가운데 슬라이더를 마우스로 드래그하여 번역 전/후 전체 화면을 직접 비교해보세요.
      </p>

      <div
        ref={ref}
        onMouseMove={onMouse}
        onMouseDown={(e) => onDrag(e.clientX)}
        className="relative mx-auto mt-6 aspect-[9/13] max-w-[280px] cursor-ew-resize select-none overflow-hidden rounded-card bg-zinc-100"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-amber-100 via-rose-100 to-zinc-200" />
        <span className="absolute left-3 top-3 rounded-pill bg-fuchsia-500/90 px-2 py-0.5 text-[10px] font-bold text-white">
          站酷Loook
        </span>
        <span className="absolute left-1/2 top-12 -translate-x-1/2 rounded-pill bg-zinc-900/90 px-3 py-1 text-[11px] font-semibold text-white">
          Before (원본)
        </span>
        <span className="absolute bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-center text-[16px] font-bold text-zinc-700">
          这个设计太聪明了!
        </span>

        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-violet-100 via-pink-100 to-blue-100" />
          <span className="absolute right-3 top-3 rounded-pill bg-violet-600 px-2 py-0.5 text-[10px] font-bold text-white">
            ✨ Passink
          </span>
          <span className="absolute left-1/2 top-12 -translate-x-1/2 rounded-pill bg-violet-600 px-3 py-1 text-[11px] font-semibold text-white">
            After (Passink Remix)
          </span>
          <span className="absolute bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-center text-[16px] font-bold text-violet-700">
            이 디자인 진짜 똑똑해요!
          </span>
        </div>

        <div
          className="absolute inset-y-0 z-10 -ml-px w-0.5 bg-white shadow-pop"
          style={{ left: `${pos}%` }}
        >
          <span className="absolute left-1/2 top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-violet-600 shadow-pop">
            <ChevronsLeftRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </section>
  );
}
