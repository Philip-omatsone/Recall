"use client";

import Image from "next/image";
import { Star, Calendar } from "lucide-react";
import { MEDIA_TYPE_COLORS } from "@/lib/types";
import { MediaBadge } from "./media-badge";

const GHOST_ENTRIES = [
  {
    title: "Dune: Part Two",
    creator: "Denis Villeneuve",
    type: "film" as const,
    date: "Mar 12",
    rating: 5,
    thumbnail: "https://image.tmdb.org/t/p/w200/8b8R8l88Qje9dn9OE8PY05Nez7.jpg",
  },
  {
    title: "Atomic Habits",
    creator: "James Clear",
    type: "book" as const,
    date: "Feb 28",
    rating: 4,
    thumbnail: "https://covers.openlibrary.org/b/id/12547191-M.jpg",
  },
  {
    title: "Severance",
    creator: "Apple TV+",
    type: "tv" as const,
    date: "Feb 20",
    rating: 5,
    thumbnail: "https://image.tmdb.org/t/p/w200/pBp2t4gJwNVaVGgjOpLBBMOAcw0.jpg",
  },
  {
    title: "The Joe Rogan Experience",
    creator: "Joe Rogan",
    type: "podcast" as const,
    date: "Feb 15",
    rating: 3,
    thumbnail: null,
  },
];

interface EmptyStateProps {
  filteredMessage?: string;
}

export function EmptyState({ filteredMessage }: EmptyStateProps) {
  if (filteredMessage) {
    return (
      <div className="text-center py-16 animate-fade-in">
        <p className="text-warm-text-muted text-lg">{filteredMessage}</p>
        <p className="text-warm-text-muted/50 text-sm mt-2">
          Try adjusting your filters or search for something new to log.
        </p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Welcome message */}
      <div className="text-center mb-8">
        <h2 className="font-serif text-3xl font-semibold text-warm-gold mb-2">
          Start your story
        </h2>
        <p className="text-warm-text-muted text-lg max-w-md mx-auto">
          Search above to log the first book, film, or show you&apos;ve enjoyed.
          Every great collection starts with one.
        </p>
      </div>

      {/* Ghost preview cards */}
      <div className="space-y-3 opacity-100">
        {GHOST_ENTRIES.map((entry, idx) => (
          <div
            key={idx}
            className="ghost-pulse bg-warm-surface/50 border border-warm-border/30 rounded-xl p-4"
            style={{ animationDelay: `${idx * 0.5}s` }}
          >
            <div className="flex gap-3">
              {entry.thumbnail ? (
                <Image
                  src={entry.thumbnail}
                  alt=""
                  width={48}
                  height={68}
                  className="rounded-lg object-cover shrink-0 opacity-30"
                  style={{ width: 48, height: 68 }}
                  unoptimized
                />
              ) : (
                <div className="w-[48px] h-[68px] bg-warm-border/10 rounded-lg shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-medium text-sm leading-tight text-warm-text/30">
                    {entry.title}
                  </h3>
                  <span className="flex items-center gap-1 text-xs text-warm-text-muted/30 shrink-0">
                    <Calendar size={12} />
                    {entry.date}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1.5">
                  <span
                    className="inline-flex items-center rounded-full text-xs px-2 py-0.5 opacity-30"
                    style={{
                      backgroundColor: `${MEDIA_TYPE_COLORS[entry.type]}20`,
                      color: MEDIA_TYPE_COLORS[entry.type],
                      border: `1px solid ${MEDIA_TYPE_COLORS[entry.type]}40`,
                    }}
                  >
                    {entry.type.charAt(0).toUpperCase() + entry.type.slice(1)}
                  </span>
                  <span className="text-xs text-warm-text-muted/30">
                    {entry.creator}
                  </span>
                </div>
                <div className="flex items-center gap-0.5 mt-2">
                  {Array.from({ length: entry.rating }).map((_, i) => (
                    <Star
                      key={i}
                      size={12}
                      className="fill-warm-gold/20 text-warm-gold/20"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
