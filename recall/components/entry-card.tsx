"use client";

import Image from "next/image";
import { Star } from "lucide-react";
import type { MediaEntry } from "@/lib/types";
import { MediaBadge } from "./media-badge";

interface EntryCardProps {
  entry: MediaEntry;
  onClick: (entry: MediaEntry) => void;
  style?: React.CSSProperties;
}

export function EntryCard({ entry, onClick, style }: EntryCardProps) {
  return (
    <button
      onClick={() => onClick(entry)}
      className="w-full text-left bg-warm-surface border border-warm-border rounded-xl p-4 card-hover group"
      style={style}
    >
      <div className="flex gap-4">
        {entry.thumbnail_url ? (
          <Image
            src={entry.thumbnail_url}
            alt={entry.title}
            width={56}
            height={80}
            className="rounded-lg object-cover shrink-0 group-hover:shadow-md transition-shadow"
            style={{ width: 56, height: 80 }}
            unoptimized
          />
        ) : (
          <div className="w-[56px] h-[80px] bg-warm-bg rounded-lg shrink-0 flex items-center justify-center border border-warm-border">
            <span className="text-warm-text-tertiary text-xl font-serif">
              {entry.title.charAt(0)}
            </span>
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h3 className="font-serif text-base font-normal leading-tight truncate text-warm-text">
            {entry.title}
          </h3>
          <p className="text-sm text-warm-text-secondary mt-0.5 truncate">
            {[entry.creator, entry.year].filter(Boolean).join(" \u00b7 ")}
          </p>
          <div className="flex items-center gap-2 mt-2">
            <MediaBadge type={entry.media_type} />
            {entry.rating && (
              <div className="flex items-center gap-0.5">
                {Array.from({ length: entry.rating }).map((_, i) => (
                  <Star
                    key={i}
                    size={12}
                    className="fill-amber-400 text-amber-400"
                  />
                ))}
              </div>
            )}
          </div>
          {entry.note && (
            <p className="text-xs text-warm-text-secondary mt-2 truncate italic">
              &ldquo;{entry.note}&rdquo;
            </p>
          )}
        </div>
      </div>
    </button>
  );
}
