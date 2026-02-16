"use client";

import { Clock, BarChart3, Settings } from "lucide-react";
import type { Tab } from "./mobile-nav";

interface TopNavProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const navItems: Array<{ id: Tab; icon: React.ElementType; label: string }> = [
  { id: "timeline", icon: Clock, label: "Timeline" },
  { id: "stats", icon: BarChart3, label: "Stats" },
  { id: "settings", icon: Settings, label: "Settings" },
];

export function TopNav({ activeTab, onTabChange }: TopNavProps) {
  return (
    <header className="hidden md:flex items-center justify-between px-6 py-4 border-b border-warm-border bg-warm-surface/80 backdrop-blur-md sticky top-0 z-40">
      <h1 className="font-serif text-2xl text-coral tracking-tight">
        Recall
      </h1>
      <nav className="flex items-center gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? "text-coral"
                  : "text-warm-text-secondary hover:text-warm-text hover:bg-warm-surface-hover"
              }`}
            >
              <Icon size={16} />
              {item.label}
              {isActive && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-coral rounded-full" />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
