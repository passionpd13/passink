import { Fan, Play, Star, Box, Tag as TagIcon, Flower, Sparkles } from "lucide-react";

const ICONS: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  fan: Fan,
  play: Play,
  star: Star,
  box: Box,
  tag: TagIcon,
  flower: Flower,
  sparkles: Sparkles
};

export function ThumbArt({
  color,
  icon,
  className = ""
}: {
  color: string;
  icon: string;
  className?: string;
}) {
  const Icon = ICONS[icon] ?? Fan;
  return (
    <div
      className={`relative flex aspect-[9/12] items-center justify-center overflow-hidden rounded-t-card ${className}`}
      style={{ background: color }}
    >
      <Icon className="h-14 w-14 text-ink/60" strokeWidth={1.5} />
    </div>
  );
}
