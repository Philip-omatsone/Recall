"use client";

import Image from "next/image";
import { Star, Calendar } from "lucide-react";
import type { MediaEntry } from "@/lib/types";
import { MediaBadge } from "./media-badge";

interface EntryCardProps {
  entry: MediaEntry;
  onClick: (entry: MediaEntry) => void;
}

export function EntryCard({ entry, onClick }: EntryCardProps) {
  const date = new Date(entry.created_at);
  const formattedDate = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return (
    <button
      onClick={() => onClick(entry)}
      className="w-full text-left bg-warm-surface border border-warm-border rounded-xl p-4 hover:bg-warm-surface-hover hover:border-warm-gold/20 transition-all group animate-fade-in"
    >
      <div className="flex gap-3">
        {entry.thumbnail_url ? (
          <Image
            src={entry.thumbnail_url}
            alt={entry.title}
            width={48}
            height={68}
            className="rounded-lg object-cover shrink-0 group-hover:shadow-lg transition-shadow"
            style={{ width: 48, height: 68 }}
            unoptimized
          />
        ) : (
          <div className="w-[48px] h-[68px] bg-warm-border/20 rounded-lg shrink-0 flex items-center justify-center">
            <span className="text-warm-text-muted/30 text-lg font-serif">
              {entry.title.charAt(0)}
            </span>
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-medium text-sm leading-tight truncate">
              {entry.title}
            </h3>
            <span className="flex items-center gap-1 text-xs text-warm-text-muted shrink-0">
              <Calendar size={12} />
              {formattedDate}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-1.5">
            <MediaBadge type={entry.media_type} />
            {entry.creator && (
              <span className="text-xs text-warm-text-muted truncate">
                {entry.creator}
              </span>
            )}
          </div>
          {(entry.note || entry.rating) && (
            <div className="flex items-center gap-2 mt-2">
              {entry.rating && (
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: entry.rating }).map((_, i) => (
                    <Star
                      key={i}
                      size={12}
                      className="fill-warm-gold text-warm-gold"
                    />
                  ))}
                </div>
              )}
              {entry.note && (
                <p className="text-xs text-warm-text-muted/70 truncate italic">
                  &ldquo;{entry.note}&rdquo;
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </button>
  );
}
