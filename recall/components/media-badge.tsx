"use client";

import {
  BookOpen,
  Film,
  Tv,
  Headphones,
  Music,
  Youtube,
  FileText,
  Ticket,
  MoreHorizontal,
} from "lucide-react";
import type { MediaType } from "@/lib/types";
import { MEDIA_TYPE_COLORS, MEDIA_TYPE_LABELS } from "@/lib/types";

const MEDIA_ICONS: Record<MediaType, React.ElementType> = {
  book: BookOpen,
  film: Film,
  tv: Tv,
  podcast: Headphones,
  music: Music,
  youtube: Youtube,
  article: FileText,
  live: Ticket,
  other: MoreHorizontal,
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

  const sizeClasses = size === "sm" ? "text-xs px-2 py-0.5 gap-1" : "text-sm px-2.5 py-1 gap-1.5";
  const iconSize = size === "sm" ? 12 : 14;

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${sizeClasses}`}
      style={{
        backgroundColor: `${color}20`,
        color: color,
        border: `1px solid ${color}40`,
      }}
    >
      <Icon size={iconSize} />
      {label}
    </span>
  );
}
