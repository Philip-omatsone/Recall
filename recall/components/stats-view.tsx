"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Star,
  CalendarDays,
  BarChart3,
  AlertCircle,
  Clock,
} from "lucide-react";
import { MEDIA_TYPE_COLORS, MEDIA_TYPE_LABELS } from "@/lib/types";
import type { MediaType } from "@/lib/types";
import { MediaBadge } from "./media-badge";

interface StatsData {
  allTimeCount: number;
  thisYearCount: number;
  thisMonthCount: number;
  lastMonthCount: number;
  monthTrend: "up" | "down" | "same";
  topRated: Array<{
    id: string;
    title: string;
    media_type: MediaType;
    rating: number;
    thumbnail_url: string | null;
  }>;
  onThisDay: Array<{
    id: string;
    title: string;
    media_type: MediaType;
    thumbnail_url: string | null;
    created_at: string;
  }>;
  mostActiveDay: string | null;
  typeCounts: Record<string, number>;
  dormantTypes: Array<{ type: string; weeksAgo: number }>;
}

export function StatsView() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/stats");
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch {
        // Failed silently
      }
      setLoading(false);
    }
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-24 bg-warm-surface rounded-xl" />
        ))}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12 text-warm-text-muted">
        Unable to load stats.
      </div>
    );
  }

  const TrendIcon =
    stats.monthTrend === "up"
      ? TrendingUp
      : stats.monthTrend === "down"
        ? TrendingDown
        : Minus;
  const trendColor =
    stats.monthTrend === "up"
      ? "text-green-400"
      : stats.monthTrend === "down"
        ? "text-red-400"
        : "text-warm-text-muted";

  return (
    <div className="space-y-4">
      {/* Count cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-warm-surface border border-warm-border rounded-xl p-4 text-center">
          <p className="text-3xl font-serif font-bold text-warm-gold">
            {stats.allTimeCount}
          </p>
          <p className="text-xs text-warm-text-muted mt-1">All time</p>
        </div>
        <div className="bg-warm-surface border border-warm-border rounded-xl p-4 text-center">
          <p className="text-3xl font-serif font-bold text-warm-text">
            {stats.thisYearCount}
          </p>
          <p className="text-xs text-warm-text-muted mt-1">This year</p>
        </div>
        <div className="bg-warm-surface border border-warm-border rounded-xl p-4 text-center">
          <p className="text-3xl font-serif font-bold text-warm-text">
            {stats.thisMonthCount}
          </p>
          <p className="text-xs text-warm-text-muted mt-1">This month</p>
        </div>
      </div>

      {/* Pattern insight cards */}
      <div className="space-y-2">
        {/* Monthly trend */}
        <div className="bg-warm-surface border border-warm-border rounded-xl p-4 flex items-center gap-3">
          <TrendIcon size={20} className={trendColor} />
          <p className="text-sm">
            You&apos;ve logged{" "}
            <span className="font-semibold text-warm-gold">
              {stats.thisMonthCount}
            </span>{" "}
            items this month{" "}
            {stats.monthTrend === "up" && (
              <span className="text-green-400">
                &mdash; up from {stats.lastMonthCount} last month
              </span>
            )}
            {stats.monthTrend === "down" && (
              <span className="text-red-400">
                &mdash; down from {stats.lastMonthCount} last month
              </span>
            )}
            {stats.monthTrend === "same" && (
              <span className="text-warm-text-muted">
                &mdash; same as last month
              </span>
            )}
          </p>
        </div>

        {/* Most active day */}
        {stats.mostActiveDay && (
          <div className="bg-warm-surface border border-warm-border rounded-xl p-4 flex items-center gap-3">
            <CalendarDays size={20} className="text-warm-gold" />
            <p className="text-sm">
              Your most active day is{" "}
              <span className="font-semibold text-warm-gold">
                {stats.mostActiveDay}
              </span>
            </p>
          </div>
        )}

        {/* Dormant types */}
        {stats.dormantTypes.slice(0, 2).map((dt) => (
          <div
            key={dt.type}
            className="bg-warm-surface border border-warm-border rounded-xl p-4 flex items-center gap-3"
          >
            <AlertCircle size={20} className="text-warm-text-muted" />
            <p className="text-sm">
              You haven&apos;t logged any{" "}
              <span
                className="font-semibold"
                style={{
                  color:
                    MEDIA_TYPE_COLORS[dt.type as MediaType] || "#6b7280",
                }}
              >
                {MEDIA_TYPE_LABELS[dt.type as MediaType] ||
                  dt.type}
                s
              </span>{" "}
              in {dt.weeksAgo} weeks
            </p>
          </div>
        ))}
      </div>

      {/* Type breakdown */}
      {Object.keys(stats.typeCounts).length > 0 && (
        <div className="bg-warm-surface border border-warm-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 size={16} className="text-warm-gold" />
            <h3 className="font-medium text-sm">By type</h3>
          </div>
          <div className="space-y-2">
            {Object.entries(stats.typeCounts)
              .sort((a, b) => b[1] - a[1])
              .map(([type, count]) => {
                const maxCount = Math.max(
                  ...Object.values(stats.typeCounts)
                );
                const width = (count / maxCount) * 100;
                return (
                  <div key={type} className="flex items-center gap-3">
                    <MediaBadge type={type as MediaType} />
                    <div className="flex-1 h-2 bg-warm-bg rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${width}%`,
                          backgroundColor:
                            MEDIA_TYPE_COLORS[type as MediaType] ||
                            "#6b7280",
                        }}
                      />
                    </div>
                    <span className="text-xs text-warm-text-muted w-6 text-right">
                      {count}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Top rated */}
      {stats.topRated.length > 0 && (
        <div className="bg-warm-surface border border-warm-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Star size={16} className="fill-warm-gold text-warm-gold" />
            <h3 className="font-medium text-sm">Top rated</h3>
          </div>
          <div className="space-y-2">
            {stats.topRated.map((entry) => (
              <div key={entry.id} className="flex items-center gap-3">
                {entry.thumbnail_url ? (
                  <Image
                    src={entry.thumbnail_url}
                    alt=""
                    width={32}
                    height={44}
                    className="rounded object-cover"
                    style={{ width: 32, height: 44 }}
                    unoptimized
                  />
                ) : (
                  <div className="w-8 h-11 bg-warm-border/20 rounded" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {entry.title}
                  </p>
                </div>
                <MediaBadge type={entry.media_type} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* On this day */}
      {stats.onThisDay.length > 0 && (
        <div className="bg-warm-surface border border-warm-gold/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Clock size={16} className="text-warm-gold" />
            <h3 className="font-medium text-sm">On this day last year</h3>
          </div>
          <div className="space-y-2">
            {stats.onThisDay.map((entry) => (
              <div key={entry.id} className="flex items-center gap-3">
                {entry.thumbnail_url ? (
                  <Image
                    src={entry.thumbnail_url}
                    alt=""
                    width={32}
                    height={44}
                    className="rounded object-cover"
                    style={{ width: 32, height: 44 }}
                    unoptimized
                  />
                ) : (
                  <div className="w-8 h-11 bg-warm-border/20 rounded" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {entry.title}
                  </p>
                </div>
                <MediaBadge type={entry.media_type} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty stats message */}
      {stats.allTimeCount === 0 && (
        <div className="text-center py-8">
          <p className="text-warm-text-muted">
            Log your first entry to see your stats come alive.
          </p>
        </div>
      )}
    </div>
  );
}
