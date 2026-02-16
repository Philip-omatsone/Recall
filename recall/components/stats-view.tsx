"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Star,
  Flame,
  CalendarDays,
  AlertCircle,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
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
    creator?: string | null;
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
  monthly: Array<{ month: string; count: number }>;
  streak: number;
  insights: string[];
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
        // Failed
      }
      setLoading(false);
    }
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="h-24 bg-warm-surface border border-warm-border rounded-xl"
          />
        ))}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12 text-warm-text-secondary">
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
      ? "text-success"
      : stats.monthTrend === "down"
        ? "text-red-500"
        : "text-warm-text-secondary";

  // Prepare donut chart data
  const donutData = Object.entries(stats.typeCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([type, count]) => ({
      name: MEDIA_TYPE_LABELS[type as MediaType] || type,
      value: count,
      color: MEDIA_TYPE_COLORS[type as MediaType] || "#6B7280",
    }));

  const insightIcons: Record<string, React.ElementType> = {};
  stats.insights.forEach((insight) => {
    if (insight.includes("streak")) insightIcons[insight] = Flame;
    else if (insight.includes("Most active")) insightIcons[insight] = CalendarDays;
    else if (insight.includes("No ")) insightIcons[insight] = AlertCircle;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <h2 className="font-serif text-2xl text-warm-text">
        Your Story in Numbers
      </h2>

      {/* Count cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-warm-surface border border-warm-border rounded-xl p-4 text-center">
          <p className="text-3xl font-serif text-coral">
            {stats.allTimeCount}
          </p>
          <p className="text-xs text-warm-text-tertiary mt-1">Total items</p>
        </div>
        <div className="bg-warm-surface border border-warm-border rounded-xl p-4 text-center">
          <p className="text-3xl font-serif text-warm-text">
            {stats.thisYearCount}
          </p>
          <p className="text-xs text-warm-text-tertiary mt-1">This year</p>
        </div>
        <div className="bg-warm-surface border border-warm-border rounded-xl p-4 text-center">
          <div className="flex items-center justify-center gap-1">
            <p className="text-3xl font-serif text-warm-text">
              {stats.thisMonthCount}
            </p>
            <TrendIcon size={16} className={trendColor} />
          </div>
          <p className="text-xs text-warm-text-tertiary mt-1">This month</p>
        </div>
      </div>

      {/* Donut chart */}
      {donutData.length > 0 && (
        <div className="bg-warm-surface border border-warm-border rounded-xl p-5">
          <h3 className="font-medium text-sm text-warm-text mb-4">
            What you&apos;ve been into
          </h3>
          <div className="flex items-center gap-4">
            <div className="w-32 h-32 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={30}
                    outerRadius={55}
                    paddingAngle={2}
                    dataKey="value"
                    stroke="none"
                  >
                    {donutData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-1.5">
              {donutData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-xs text-warm-text-secondary flex-1">
                    {item.name}
                  </span>
                  <span className="text-xs font-medium text-warm-text">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Monthly bar chart */}
      {stats.monthly && stats.monthly.some((m) => m.count > 0) && (
        <div className="bg-warm-surface border border-warm-border rounded-xl p-5">
          <h3 className="font-medium text-sm text-warm-text mb-4">
            Your Year
          </h3>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.monthly}>
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 10, fill: "#9CA3AF" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis hide />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E8E5E0",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" fill="#E85D3A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Insights */}
      {stats.insights.length > 0 && (
        <div className="bg-warm-surface border border-warm-border rounded-xl p-5">
          <h3 className="font-medium text-sm text-warm-text mb-3">
            Highlights
          </h3>
          <div className="space-y-2">
            {stats.insights.map((insight, idx) => {
              const Icon = insightIcons[insight] || Flame;
              return (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3 bg-warm-bg rounded-lg"
                >
                  <Icon size={16} className="text-coral shrink-0 mt-0.5" />
                  <p className="text-sm text-warm-text-secondary">{insight}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Top rated */}
      {stats.topRated.length > 0 && (
        <div className="bg-warm-surface border border-warm-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Star size={16} className="fill-amber-400 text-amber-400" />
            <h3 className="font-medium text-sm">Your Favourites</h3>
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
                    className="rounded-lg object-cover"
                    style={{ width: 32, height: 44 }}
                    unoptimized
                  />
                ) : (
                  <div className="w-8 h-11 bg-warm-bg border border-warm-border rounded-lg" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{entry.title}</p>
                  {entry.creator && (
                    <p className="text-xs text-warm-text-tertiary truncate">
                      {entry.creator}
                    </p>
                  )}
                </div>
                <MediaBadge type={entry.media_type} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty stats */}
      {stats.allTimeCount === 0 && (
        <div className="text-center py-8">
          <p className="text-warm-text-secondary">
            Log your first entry to see your stats come alive.
          </p>
        </div>
      )}
    </div>
  );
}
