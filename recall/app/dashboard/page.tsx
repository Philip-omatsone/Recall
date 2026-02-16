"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { MediaEntry } from "@/lib/types";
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
      // Failed silently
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

  function getFilteredEmptyMessage(): string | undefined {
    if (totalCount === 0 && selectedType === "all" && dateRange === "all") {
      return undefined; // Full empty state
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

  return (
    <div className="min-h-screen bg-warm-bg">
      <TopNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Mobile header */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 border-b border-warm-border bg-warm-surface/50 backdrop-blur-md sticky top-0 z-30">
        <h1 className="font-serif text-xl font-bold text-warm-gold">Recall</h1>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 pb-24 md:pb-6">
        {/* Timeline view */}
        {(activeTab === "timeline" || activeTab === "search") && (
          <div className="space-y-5">
            {/* Search bar - always visible on desktop, togglable on mobile */}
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
                {(entries.length > 0 || selectedType !== "all" || dateRange !== "all") && (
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
                        className="h-24 bg-warm-surface rounded-xl animate-pulse"
                      />
                    ))}
                  </div>
                ) : entries.length > 0 ? (
                  <div className="space-y-3">
                    {entries.map((entry) => (
                      <EntryCard
                        key={entry.id}
                        entry={entry}
                        onClick={setSelectedEntry}
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    filteredMessage={getFilteredEmptyMessage()}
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
