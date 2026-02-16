"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Plus, Film, BookOpen, Music } from "lucide-react";
import { toast } from "sonner";
import type { SearchResult, MediaType } from "@/lib/types";
import { MEDIA_TYPE_COLORS } from "@/lib/types";
import { MediaBadge } from "./media-badge";

interface EmptyStateProps {
  filteredMessage?: string;
  onEntryLogged?: () => void;
  onQuickAction?: (type: MediaType) => void;
}

export function EmptyState({
  filteredMessage,
  onEntryLogged,
  onQuickAction,
}: EmptyStateProps) {
  const [suggestions, setSuggestions] = useState<SearchResult[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  useEffect(() => {
    if (filteredMessage) return;
    async function fetchSuggestions() {
      setLoadingSuggestions(true);
      try {
        const res = await fetch("/api/suggestions");
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.suggestions || []);
        }
      } catch {
        // Fallback
      }
      setLoadingSuggestions(false);
    }
    fetchSuggestions();
  }, [filteredMessage]);

  async function logSuggestion(item: SearchResult) {
    try {
      const res = await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
      if (res.ok) {
        toast.success("Added to your collection \u2713", {
          description: item.title,
          duration: 2500,
        });
        onEntryLogged?.();
      }
    } catch {
      toast.error("Failed to log entry");
    }
  }

  if (filteredMessage) {
    return (
      <div className="text-center py-16 animate-fade-in">
        <p className="text-warm-text-secondary text-lg">{filteredMessage}</p>
        <p className="text-warm-text-tertiary text-sm mt-2">
          Try adjusting your filters or search for something new to log.
        </p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-8">
      {/* Welcome */}
      <div className="text-center">
        <p className="text-warm-text-secondary text-lg">
          Your cultural diary starts here
        </p>
      </div>

      {/* Quick suggestion cards */}
      <div className="grid grid-cols-3 gap-3">
        <button
          onClick={() => onQuickAction?.("film")}
          className="flex flex-col items-center gap-2 p-4 bg-warm-surface border border-warm-border rounded-xl card-hover"
        >
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ backgroundColor: `${MEDIA_TYPE_COLORS.film}15` }}
          >
            <Film size={20} style={{ color: MEDIA_TYPE_COLORS.film }} />
          </div>
          <span className="text-xs font-medium text-warm-text-secondary">
            Log a film
          </span>
        </button>
        <button
          onClick={() => onQuickAction?.("book")}
          className="flex flex-col items-center gap-2 p-4 bg-warm-surface border border-warm-border rounded-xl card-hover"
        >
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ backgroundColor: `${MEDIA_TYPE_COLORS.book}15` }}
          >
            <BookOpen size={20} style={{ color: MEDIA_TYPE_COLORS.book }} />
          </div>
          <span className="text-xs font-medium text-warm-text-secondary">
            Log a book
          </span>
        </button>
        <button
          onClick={() => onQuickAction?.("music")}
          className="flex flex-col items-center gap-2 p-4 bg-warm-surface border border-warm-border rounded-xl card-hover"
        >
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ backgroundColor: `${MEDIA_TYPE_COLORS.music}15` }}
          >
            <Music size={20} style={{ color: MEDIA_TYPE_COLORS.music }} />
          </div>
          <span className="text-xs font-medium text-warm-text-secondary">
            Log an album
          </span>
        </button>
      </div>

      {/* Popular right now */}
      {suggestions.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-warm-text-secondary mb-3">
            Popular right now
          </h3>
          <div className="space-y-2">
            {suggestions.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 bg-warm-surface border border-warm-border rounded-xl p-3 stagger-fade-in card-hover"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                {item.thumbnail_url ? (
                  <Image
                    src={item.thumbnail_url}
                    alt=""
                    width={36}
                    height={52}
                    className="rounded-lg object-cover shrink-0"
                    style={{ width: 36, height: 52 }}
                    unoptimized
                  />
                ) : (
                  <div className="w-[36px] h-[52px] bg-warm-bg rounded-lg shrink-0 flex items-center justify-center border border-warm-border">
                    <span className="text-warm-text-tertiary text-sm font-serif">
                      {item.title.charAt(0)}
                    </span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <MediaBadge type={item.media_type} />
                    {item.creator && (
                      <span className="text-xs text-warm-text-tertiary truncate">
                        {item.creator}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => logSuggestion(item)}
                  className="shrink-0 w-8 h-8 rounded-full bg-coral text-white hover:bg-coral-hover transition-all flex items-center justify-center"
                >
                  <Plus size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {loadingSuggestions && (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-16 bg-warm-surface border border-warm-border rounded-xl animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Hint */}
      <p className="text-center text-sm text-warm-text-tertiary">
        Tap + to log your first item
      </p>
    </div>
  );
}
