"use client";

import { useEffect, useState } from "react";

function partOfDay(hour: number) {
  if (hour < 5) return "늦은 밤";
  if (hour < 12) return "오전";
  if (hour < 18) return "오후";
  return "저녁";
}

export function WorkspaceGreeting({ name }: { name: string }) {
  const [phrase, setPhrase] = useState("기분 좋은 오후");

  useEffect(() => {
    const part = partOfDay(new Date().getHours());
    setPhrase(`기분 좋은 ${part}`);
  }, []);

  return (
    <div>
      <div className="text-eyebrow font-semibold uppercase text-ink-mute">workspace</div>
      <h1 className="mt-1 text-[28px] font-bold tracking-tight text-ink">
        {phrase}입니다, <span className="text-brand">{name}님</span>
      </h1>
    </div>
  );
}
