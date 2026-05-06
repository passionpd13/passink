import { cn } from "@/lib/cn";

export function PlatformBadge({
  platform,
  className
}: {
  platform: string;
  className?: string;
}) {
  const isTT = platform?.toLowerCase() === "tt" || platform?.toLowerCase() === "tiktok";
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-md px-2 text-[11px] font-bold tracking-wide text-white",
        isTT ? "bg-ink" : "bg-[#D6336C]",
        className
      )}
    >
      {isTT ? "TT" : "IG"}
    </span>
  );
}
