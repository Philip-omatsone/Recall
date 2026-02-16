"use client";

import {
  BookOpen,
  Film,
  Tv,
  Mic,
  Music,
  Play,
  FileText,
  Ticket,
  Zap,
} from "lucide-react";
import type { MediaType } from "@/lib/types";
import { MEDIA_TYPE_COLORS, MEDIA_TYPE_LABELS } from "@/lib/types";

const MEDIA_ICONS: Record<MediaType, React.ElementType> = {
  book: BookOpen,
  film: Film,
  tv: Tv,
  podcast: Mic,
  music: Music,
  youtube: Play,
  article: FileText,
  live: Ticket,
  other: Zap,
};

export function MediaBadge({
  type,
  size = "sm",
}: {
  type: MediaType;
  size?: "sm" | "md";
}) {
  const Icon = MEDIA_ICONS[type];
  const color = MEDIA_TYPE_COLORS[type];
  const label = MEDIA_TYPE_LABELS[type];

  const sizeClasses =
    size === "sm" ? "text-xs px-2 py-0.5 gap-1" : "text-sm px-2.5 py-1 gap-1.5";
  const iconSize = size === "sm" ? 12 : 14;

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${sizeClasses}`}
      style={{
        backgroundColor: `${color}15`,
        color: color,
      }}
    >
      <Icon size={iconSize} />
      {label}
    </span>
  );
}
