"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Search, Plus, X, Link as LinkIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";
import type { SearchResult, MediaType } from "@/lib/types";
import { MEDIA_TYPE_LABELS, NOTE_PLACEHOLDERS } from "@/lib/types";
import { MediaBadge } from "./media-badge";

interface SearchBarProps {
  onEntryLogged: () => void;
  autoFocus?: boolean;
}

export function SearchBar({ onEntryLogged, autoFocus = false }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [urlBanner, setUrlBanner] = useState<SearchResult | null>(null);
  const [notePrompt, setNotePrompt] = useState<{
    result: SearchResult;
    entryId: string;
  } | null>(null);
  const [noteText, setNoteText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  // Click outside handler
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setShowResults(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // URL paste detection
  useEffect(() => {
    async function checkClipboard() {
      try {
        const text = await navigator.clipboard.readText();
        if (
          text &&
          (text.startsWith("http://") || text.startsWith("https://"))
        ) {
          const res = await fetch(
            `/api/search/url?url=${encodeURIComponent(text)}`
          );
          if (res.ok) {
            const data = await res.json();
            setUrlBanner(data.result);
          }
        }
      } catch {
        // Clipboard API not available or denied
      }
    }

    function handleFocus() {
      checkClipboard();
    }

    const input = inputRef.current;
    input?.addEventListener("focus", handleFocus);
    return () => input?.removeEventListener("focus", handleFocus);
  }, []);

  const search = useCallback(async (q: string) => {
    if (q.trim().length < 2) {
      setResults([]);
      setShowResults(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q.trim())}`);
      if (res.ok) {
        const data = await res.json();
        setResults(data.results);
        setShowResults(true);
      }
    } catch {
      // Search failed silently
    }
    setLoading(false);
  }, []);

  function handleInputChange(value: string) {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(value), 300);
  }

  async function logEntry(result: SearchResult) {
    // Optimistic - show toast immediately
    toast.success("Logged \u2713", {
      description: result.title,
      duration: 2000,
    });
    setShowResults(false);
    setQuery("");
    setResults([]);

    try {
      const res = await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result),
      });
      if (res.ok) {
        const data = await res.json();
        setNotePrompt({ result, entryId: data.entry.id });
        onEntryLogged();
      }
    } catch {
      toast.error("Failed to log entry");
    }
  }

  async function logUrlEntry() {
    if (!urlBanner) return;
    await logEntry(urlBanner);
    setUrlBanner(null);
  }

  async function saveNote() {
    if (!notePrompt) return;
    try {
      await fetch("/api/entries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: notePrompt.entryId,
          note: noteText || null,
        }),
      });
    } catch {
      // Silent fail
    }
    setNotePrompt(null);
    setNoteText("");
    onEntryLogged();
  }

  // Group results by media type
  const grouped = results.reduce(
    (acc, r) => {
      if (!acc[r.media_type]) acc[r.media_type] = [];
      acc[r.media_type].push(r);
      return acc;
    },
    {} as Record<MediaType, SearchResult[]>
  );

  return (
    <div className="relative w-full">
      {/* URL paste banner */}
      {urlBanner && (
        <div className="mb-3 flex items-center gap-3 bg-warm-surface border border-warm-gold/30 rounded-lg p-3 animate-slide-down">
          <LinkIcon size={16} className="text-warm-gold shrink-0" />
          {urlBanner.thumbnail_url && (
            <Image
              src={urlBanner.thumbnail_url}
              alt=""
              width={40}
              height={40}
              className="rounded object-cover"
              unoptimized
            />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{urlBanner.title}</p>
            <p className="text-xs text-warm-text-muted">Log this from your clipboard?</p>
          </div>
          <button
            onClick={logUrlEntry}
            className="shrink-0 px-3 py-1.5 bg-warm-gold text-warm-bg text-sm font-medium rounded-md hover:bg-warm-gold-light transition-colors"
          >
            Log
          </button>
          <button
            onClick={() => setUrlBanner(null)}
            className="shrink-0 p-1 text-warm-text-muted hover:text-warm-text transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Search input */}
      <div className="relative">
        <Search
          size={20}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-warm-text-muted"
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => {
            if (results.length > 0) setShowResults(true);
          }}
          placeholder="Search to log a book, film, show, album..."
          autoFocus={autoFocus}
          className="w-full pl-12 pr-12 py-4 bg-warm-surface border border-warm-border rounded-xl text-warm-text placeholder:text-warm-text-muted/60 focus-ring text-base transition-all focus:border-warm-gold/50 focus:bg-warm-surface-hover"
        />
        {loading && (
          <Loader2
            size={20}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-warm-text-muted animate-spin"
          />
        )}
        {!loading && query && (
          <button
            onClick={() => {
              setQuery("");
              setResults([]);
              setShowResults(false);
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-warm-text-muted hover:text-warm-text transition-colors"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Results dropdown */}
      {showResults && results.length > 0 && (
        <div
          ref={dropdownRef}
          className="absolute z-50 top-full mt-2 w-full bg-warm-surface border border-warm-border rounded-xl shadow-2xl overflow-hidden animate-slide-down max-h-[70vh] overflow-y-auto"
        >
          {Object.entries(grouped).map(([type, items]) => (
            <div key={type}>
              <div className="px-4 py-2 bg-warm-bg/50 border-b border-warm-border">
                <MediaBadge type={type as MediaType} size="sm" />
              </div>
              {items.map((result, idx) => (
                <div
                  key={`${type}-${idx}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-warm-surface-hover transition-colors border-b border-warm-border/50 last:border-0"
                >
                  {result.thumbnail_url ? (
                    <Image
                      src={result.thumbnail_url}
                      alt=""
                      width={40}
                      height={56}
                      className="rounded object-cover shrink-0"
                      style={{ width: 40, height: 56 }}
                      unoptimized
                    />
                  ) : (
                    <div className="w-[40px] h-[56px] bg-warm-border/30 rounded shrink-0 flex items-center justify-center">
                      <Search size={16} className="text-warm-text-muted/40" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">
                      {result.title}
                    </p>
                    <p className="text-xs text-warm-text-muted truncate">
                      {[result.creator, result.year].filter(Boolean).join(" \u00b7 ")}
                    </p>
                  </div>
                  <button
                    onClick={() => logEntry(result)}
                    className="shrink-0 w-8 h-8 rounded-full bg-warm-gold/10 text-warm-gold hover:bg-warm-gold hover:text-warm-bg transition-all flex items-center justify-center"
                  >
                    <Plus size={18} />
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Note prompt */}
      {notePrompt && (
        <div className="absolute z-50 top-full mt-2 w-full bg-warm-surface border border-warm-gold/30 rounded-xl shadow-2xl p-4 animate-scale-in">
          <p className="text-sm text-warm-text-muted mb-2">
            Add a note? <span className="text-warm-text-muted/50">(optional)</span>
          </p>
          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            maxLength={280}
            placeholder={NOTE_PLACEHOLDERS[notePrompt.result.media_type]}
            autoFocus
            className="w-full p-3 bg-warm-bg border border-warm-border rounded-lg text-sm text-warm-text placeholder:text-warm-text-muted/40 focus-ring resize-none h-20"
          />
          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-warm-text-muted">
              {noteText.length}/280
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setNotePrompt(null);
                  setNoteText("");
                }}
                className="px-3 py-1.5 text-sm text-warm-text-muted hover:text-warm-text transition-colors"
              >
                Skip
              </button>
              <button
                onClick={saveNote}
                className="px-3 py-1.5 bg-warm-gold text-warm-bg text-sm font-medium rounded-md hover:bg-warm-gold-light transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
