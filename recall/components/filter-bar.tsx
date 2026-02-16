"use client";

import { ChevronDown } from "lucide-react";
import type { MediaType } from "@/lib/types";
import { MEDIA_TYPE_COLORS, MEDIA_TYPE_LABELS } from "@/lib/types";

const MEDIA_TYPES: MediaType[] = [
  "book",
  "film",
  "tv",
  "music",
  "podcast",
  "youtube",
  "article",
  "live",
];

const DATE_RANGES = [
  { value: "all", label: "All time" },
  { value: "year", label: "This year" },
  { value: "month", label: "This month" },
  { value: "week", label: "This week" },
];

const TYPE_EMOJIS: Record<MediaType, string> = {
  book: "\uD83D\uDCD6",
  film: "\uD83C\uDFAC",
  tv: "\uD83D\uDCFA",
  podcast: "\uD83C\uDF99\uFE0F",
  music: "\uD83C\uDFB5",
  youtube: "\u25B6\uFE0F",
  article: "\uD83D\uDCC4",
  live: "\uD83C\uDFAB",
  other: "\u26A1",
};

interface FilterBarProps {
  selectedType: string;
  onTypeChange: (type: string) => void;
  dateRange: string;
  onDateRangeChange: (range: string) => void;
}

export function FilterBar({
  selectedType,
  onTypeChange,
  dateRange,
  onDateRangeChange,
}: FilterBarProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide flex-1">
        <button
          onClick={() => onTypeChange("all")}
          className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
            selectedType === "all"
              ? "bg-coral text-white"
              : "text-warm-text-secondary border border-warm-border hover:border-warm-text-tertiary"
          }`}
        >
          All
        </button>
        {MEDIA_TYPES.map((type) => {
          const isActive = selectedType === type;
          const color = MEDIA_TYPE_COLORS[type];
          return (
            <button
              key={type}
              onClick={() => onTypeChange(isActive ? "all" : type)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                isActive
                  ? "text-white"
                  : "text-warm-text-secondary border border-warm-border hover:border-warm-text-tertiary"
              }`}
              style={
                isActive
                  ? { backgroundColor: color, borderColor: color }
                  : undefined
              }
            >
              {TYPE_EMOJIS[type]} {MEDIA_TYPE_LABELS[type]}
            </button>
          );
        })}
      </div>

      <div className="relative shrink-0">
        <select
          value={dateRange}
          onChange={(e) => onDateRangeChange(e.target.value)}
          className="appearance-none bg-warm-surface border border-warm-border rounded-lg pl-3 pr-8 py-1.5 text-xs text-warm-text-secondary focus-ring cursor-pointer hover:border-warm-text-tertiary transition-colors"
        >
          {DATE_RANGES.map((range) => (
            <option key={range.value} value={range.value}>
              {range.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={14}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-warm-text-tertiary pointer-events-none"
        />
      </div>
    </div>
  );
}
