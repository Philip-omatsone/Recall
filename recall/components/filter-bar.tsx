"use client";

import { ChevronDown } from "lucide-react";
import type { MediaType } from "@/lib/types";
import { MEDIA_TYPE_COLORS, MEDIA_TYPE_LABELS } from "@/lib/types";

const MEDIA_TYPES: MediaType[] = [
  "book",
  "film",
  "tv",
  "podcast",
  "music",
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
      {/* Type filter pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide flex-1">
        <button
          onClick={() => onTypeChange("all")}
          className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
            selectedType === "all"
              ? "bg-warm-gold/20 text-warm-gold border border-warm-gold/40"
              : "text-warm-text-muted/60 border border-warm-border/50 hover:text-warm-text-muted hover:border-warm-border"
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
                  ? "border"
                  : "text-warm-text-muted/60 border border-warm-border/50 hover:text-warm-text-muted hover:border-warm-border"
              }`}
              style={
                isActive
                  ? {
                      backgroundColor: `${color}20`,
                      color: color,
                      borderColor: `${color}40`,
                    }
                  : undefined
              }
            >
              {MEDIA_TYPE_LABELS[type]}
            </button>
          );
        })}
      </div>

      {/* Date range dropdown */}
      <div className="relative shrink-0">
        <select
          value={dateRange}
          onChange={(e) => onDateRangeChange(e.target.value)}
          className="appearance-none bg-warm-surface border border-warm-border rounded-lg pl-3 pr-8 py-1.5 text-xs text-warm-text-muted focus-ring cursor-pointer hover:border-warm-gold/30 transition-colors"
        >
          {DATE_RANGES.map((range) => (
            <option key={range.value} value={range.value}>
              {range.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={14}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-warm-text-muted pointer-events-none"
        />
      </div>
    </div>
  );
}
