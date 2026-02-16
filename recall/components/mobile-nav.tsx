"use client";

import {
  Clock,
  Search,
  BarChart3,
  Settings,
  Plus,
} from "lucide-react";

export type Tab = "timeline" | "search" | "stats" | "settings";

interface MobileNavProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  onFabClick: () => void;
}

const tabs: Array<{ id: Tab; icon: React.ElementType; label: string }> = [
  { id: "timeline", icon: Clock, label: "Timeline" },
  { id: "search", icon: Search, label: "Search" },
  { id: "stats", icon: BarChart3, label: "Stats" },
  { id: "settings", icon: Settings, label: "Settings" },
];

export function MobileNav({ activeTab, onTabChange, onFabClick }: MobileNavProps) {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40">
      {/* FAB */}
      <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-50">
        <button
          onClick={onFabClick}
          className="w-14 h-14 rounded-full bg-warm-gold text-warm-bg shadow-lg shadow-warm-gold/30 flex items-center justify-center hover:bg-warm-gold-light active:scale-95 transition-all"
        >
          <Plus size={24} strokeWidth={2.5} />
        </button>
      </div>

      {/* Tab bar */}
      <nav className="bg-warm-surface/95 backdrop-blur-md border-t border-warm-border flex items-center justify-around px-2 pt-2 pb-safe">
        {tabs.map((tab, idx) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center gap-0.5 py-1.5 px-3 transition-colors ${idx < 2 ? "mr-6" : "ml-6"} ${
                isActive
                  ? "text-warm-gold"
                  : "text-warm-text-muted/60 hover:text-warm-text-muted"
              }`}
            >
              <Icon size={20} />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
