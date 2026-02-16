"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { MediaEntry, MediaType } from "@/lib/types";
import { MEDIA_TYPE_LABELS } from "@/lib/types";
import type { Tab } from "@/components/mobile-nav";
import { SearchBar } from "@/components/search-bar";
import { EntryCard } from "@/components/entry-card";
import { EntryDetail } from "@/components/entry-detail";
import { FilterBar } from "@/components/filter-bar";
import { EmptyState } from "@/components/empty-state";
import { StatsView } from "@/components/stats-view";
import { SettingsView } from "@/components/settings-view";
import { MobileNav } from "@/components/mobile-nav";
import { TopNav } from "@/components/top-nav";

function groupEntriesByDate(entries: MediaEntry[]): Record<string, MediaEntry[]> {
  const groups: Record<string, MediaEntry[]> = {};
  const now = new Date();
  const today = now.toDateString();
  const yesterday = new Date(now.getTime() - 86400000).toDateString();

  entries.forEach((entry) => {
    const entryDate = new Date(entry.created_at);
    const dateStr = entryDate.toDateString();

    let label: string;
    if (dateStr === today) {
      label = "Today";
    } else if (dateStr === yesterday) {
      label = "Yesterday";
    } else {
      label = entryDate.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
      });
    }

    if (!groups[label]) groups[label] = [];
    groups[label].push(entry);
  });

  return groups;
}

export default function DashboardPage() {
  const [entries, setEntries] = useState<MediaEntry[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState("all");
  const [dateRange, setDateRange] = useState("all");
  const [selectedEntry, setSelectedEntry] = useState<MediaEntry | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("timeline");
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedType !== "all") params.set("media_type", selectedType);
      if (dateRange !== "all") params.set("date_range", dateRange);

      const res = await fetch(`/api/entries?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setEntries(data.entries || []);
        setTotalCount(data.count || 0);
      }
    } catch {
      // Failed
    }
    setLoading(false);
  }, [selectedType, dateRange]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  function handleFabClick() {
    setActiveTab("timeline");
    setShowMobileSearch(true);
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 100);
  }

  function handleQuickAction(_type: MediaType) {
    setActiveTab("timeline");
    setShowMobileSearch(true);
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 100);
  }

  function getFilteredEmptyMessage(): string | undefined {
    if (totalCount === 0 && selectedType === "all" && dateRange === "all") {
      return undefined;
    }
    const typeLabel =
      selectedType !== "all"
        ? MEDIA_TYPE_LABELS[selectedType as keyof typeof MEDIA_TYPE_LABELS] + "s"
        : "items";
    const dateLabel =
      dateRange === "week"
        ? "this week"
        : dateRange === "month"
          ? "this month"
          : dateRange === "year"
            ? "this year"
            : "";
    return `No ${typeLabel.toLowerCase()} logged${dateLabel ? " " + dateLabel : ""}`;
  }

  const dateGroups = groupEntriesByDate(entries);
  let cardIndex = 0;

  return (
    <div className="min-h-screen bg-warm-bg">
      <TopNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Mobile header */}
      <header className="md:hidden flex items-center justify-center px-4 py-3 border-b border-warm-border bg-warm-surface/80 backdrop-blur-md sticky top-0 z-30">
        <h1 className="font-serif text-xl text-coral">Recall</h1>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 pb-24 md:pb-6">
        {/* Timeline view */}
        {(activeTab === "timeline" || activeTab === "search") && (
          <div className="space-y-5">
            {/* Search bar */}
            <div
              className={`${
                activeTab === "search" || showMobileSearch
                  ? "block"
                  : "hidden md:block"
              }`}
            >
              <SearchBar
                onEntryLogged={fetchEntries}
                autoFocus={showMobileSearch || activeTab === "search"}
              />
            </div>

            {activeTab === "timeline" && (
              <>
                {/* Filters */}
                {(entries.length > 0 ||
                  selectedType !== "all" ||
                  dateRange !== "all") && (
                  <FilterBar
                    selectedType={selectedType}
                    onTypeChange={setSelectedType}
                    dateRange={dateRange}
                    onDateRangeChange={setDateRange}
                  />
                )}

                {/* Content */}
                {loading ? (
                  <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className="h-24 bg-warm-surface border border-warm-border rounded-xl animate-pulse"
                      />
                    ))}
                  </div>
                ) : entries.length > 0 ? (
                  <div className="space-y-6">
                    {Object.entries(dateGroups).map(
                      ([dateLabel, groupEntries]) => (
                        <div key={dateLabel}>
                          {/* Date divider */}
                          <div className="flex items-center gap-3 mb-3">
                            <span className="text-xs font-medium text-warm-text-tertiary uppercase tracking-wider">
                              {dateLabel}
                            </span>
                            <div className="flex-1 h-px bg-warm-border" />
                          </div>
                          {/* Entries */}
                          <div className="space-y-2">
                            {groupEntries.map((entry) => {
                              const idx = cardIndex++;
                              return (
                                <div
                                  key={entry.id}
                                  className="stagger-fade-in"
                                  style={{
                                    animationDelay: `${idx * 50}ms`,
                                  }}
                                >
                                  <EntryCard
                                    entry={entry}
                                    onClick={setSelectedEntry}
                                  />
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <EmptyState
                    filteredMessage={getFilteredEmptyMessage()}
                    onEntryLogged={fetchEntries}
                    onQuickAction={handleQuickAction}
                  />
                )}
              </>
            )}
          </div>
        )}

        {/* Stats view */}
        {activeTab === "stats" && <StatsView />}

        {/* Settings view */}
        {activeTab === "settings" && <SettingsView />}
      </main>

      {/* Mobile nav */}
      <MobileNav
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setShowMobileSearch(false);
        }}
        onFabClick={handleFabClick}
      />

      {/* Entry detail modal */}
      {selectedEntry && (
        <EntryDetail
          entry={selectedEntry}
          onClose={() => setSelectedEntry(null)}
          onUpdated={() => {
            fetchEntries();
          }}
          onDeleted={() => {
            fetchEntries();
            setSelectedEntry(null);
          }}
        />
      )}
    </div>
  );
}
