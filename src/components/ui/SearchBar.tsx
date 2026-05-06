"use client";
import { Search } from "lucide-react";
import { cn } from "@/lib/cn";

export function SearchBar({
  value,
  onChange,
  placeholder = "검색",
  className
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-11 flex-1 items-center gap-2 rounded-btn border border-line bg-bg-card px-4",
        className
      )}
    >
      <Search className="h-4 w-4 text-ink-mute" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-[14px] text-ink placeholder:text-ink-mute focus:outline-none"
      />
    </div>
  );
}
