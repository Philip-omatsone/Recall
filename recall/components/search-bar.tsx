"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Search, Plus, X, Link as LinkIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";
import type { SearchResult, MediaType } from "@/lib/types";
import { MEDIA_TYPE_LABELS, MEDIA_TYPE_COLORS, NOTE_PLACEHOLDERS } from "@/lib/types";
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
  const [showManualForm, setShowManualForm] = useState(false);
  const [notePrompt, setNotePrompt] = useState<{
    result: SearchResult;
    entryId: string;
  } | null>(null);
  const [noteText, setNoteText] = useState("");
  const [manualForm, setManualForm] = useState({
    title: "",
    media_type: "other" as MediaType,
    creator: "",
    year: "",
    note: "",
    rating: 0,
  });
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
        setShowManualForm(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // URL paste detection - listen for paste event only (NOT focus)
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;

    async function handlePaste(e: Event) {
      const clipboardEvent = e as ClipboardEvent;
      const text = clipboardEvent.clipboardData?.getData("text") || "";
      if (text.startsWith("http://") || text.startsWith("https://")) {
        try {
          const res = await fetch(
            `/api/search/url?url=${encodeURIComponent(text)}`
          );
          if (res.ok) {
            const data = await res.json();
            setUrlBanner(data.result);
          }
        } catch {
          // URL fetch failed
        }
      }
    }

    input.addEventListener("paste", handlePaste);
    return () => input.removeEventListener("paste", handlePaste);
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
      // Search failed
    }
    setLoading(false);
  }, []);

  function handleInputChange(value: string) {
    setQuery(value);
    setShowManualForm(false);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(value), 300);
  }

  async function logEntry(result: SearchResult) {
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
        toast.success("Added to your collection \u2713", {
          description: result.title,
          duration: 2500,
        });
        setNotePrompt({ result, entryId: data.entry.id });
        onEntryLogged();
      } else {
        toast.error("Failed to log entry");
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

  async function submitManualEntry() {
    if (!manualForm.title.trim()) return;
    const entry: SearchResult = {
      title: manualForm.title.trim(),
      creator: manualForm.creator.trim() || null,
      media_type: manualForm.media_type,
      year: manualForm.year ? parseInt(manualForm.year) : null,
      thumbnail_url: null,
      source_url: null,
      external_id: null,
    };

    setShowManualForm(false);
    setShowResults(false);
    setQuery("");

    try {
      const body: Record<string, unknown> = { ...entry };
      if (manualForm.note) body.note = manualForm.note;
      if (manualForm.rating) body.rating = manualForm.rating;

      const res = await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        toast.success("Added to your collection \u2713", {
          description: entry.title,
          duration: 2500,
        });
        onEntryLogged();
        setManualForm({
          title: "",
          media_type: "other",
          creator: "",
          year: "",
          note: "",
          rating: 0,
        });
      }
    } catch {
      toast.error("Failed to log entry");
    }
  }

  // Group results by category
  const filmTvResults = results.filter(
    (r) => r.media_type === "film" || r.media_type === "tv"
  );
  const bookResults = results.filter((r) => r.media_type === "book");
  const otherResults = results.filter(
    (r) =>
      r.media_type !== "film" && r.media_type !== "tv" && r.media_type !== "book"
  );

  const MEDIA_TYPES_FOR_PICKER: MediaType[] = [
    "film",
    "book",
    "tv",
    "music",
    "podcast",
    "youtube",
    "article",
    "live",
    "other",
  ];

  return (
    <div className="relative w-full">
      {/* URL paste banner */}
      {urlBanner && (
        <div className="mb-3 flex items-center gap-3 bg-warm-surface border border-coral/30 rounded-xl p-3 animate-slide-down shadow-sm">
          <LinkIcon size={16} className="text-coral shrink-0" />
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
            <p className="text-xs text-warm-text-secondary">
              Log this?
            </p>
          </div>
          <button
            onClick={logUrlEntry}
            className="shrink-0 px-3 py-1.5 bg-coral text-white text-sm font-medium rounded-lg hover:bg-coral-hover transition-colors"
          >
            + Log
          </button>
          <button
            onClick={() => setUrlBanner(null)}
            className="shrink-0 p-1 text-warm-text-tertiary hover:text-warm-text transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Search input */}
      <div className="relative">
        <Search
          size={20}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-warm-text-tertiary"
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => {
            if (results.length > 0) setShowResults(true);
          }}
          placeholder="What did you just finish?"
          autoFocus={autoFocus}
          className="w-full pl-12 pr-12 py-4 bg-warm-surface border border-warm-border rounded-xl text-warm-text placeholder:text-warm-text-tertiary text-base transition-all search-glow focus:outline-none"
        />
        {loading && (
          <Loader2
            size={20}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-warm-text-tertiary animate-spin"
          />
        )}
        {!loading && query && (
          <button
            onClick={() => {
              setQuery("");
              setResults([]);
              setShowResults(false);
              setShowManualForm(false);
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-warm-text-tertiary hover:text-warm-text transition-colors"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Results dropdown */}
      {showResults && results.length > 0 && (
        <div
          ref={dropdownRef}
          className="absolute z-50 top-full mt-2 w-full bg-warm-surface border border-warm-border rounded-xl shadow-lg overflow-hidden animate-slide-down max-h-[70vh] overflow-y-auto"
        >
          {/* Films & TV section */}
          {filmTvResults.length > 0 && (
            <div>
              <div className="px-4 py-2 bg-warm-bg border-b border-warm-border">
                <span className="text-xs font-semibold text-warm-text-secondary uppercase tracking-wider">
                  Films & TV
                </span>
              </div>
              {filmTvResults.map((result, idx) => (
                <ResultRow
                  key={`ft-${idx}`}
                  result={result}
                  onLog={logEntry}
                />
              ))}
            </div>
          )}

          {/* Books section */}
          {bookResults.length > 0 && (
            <div>
              <div className="px-4 py-2 bg-warm-bg border-b border-warm-border">
                <span className="text-xs font-semibold text-warm-text-secondary uppercase tracking-wider">
                  Books
                </span>
              </div>
              {bookResults.map((result, idx) => (
                <ResultRow
                  key={`b-${idx}`}
                  result={result}
                  onLog={logEntry}
                />
              ))}
            </div>
          )}

          {/* Other section */}
          {otherResults.length > 0 && (
            <div>
              <div className="px-4 py-2 bg-warm-bg border-b border-warm-border">
                <span className="text-xs font-semibold text-warm-text-secondary uppercase tracking-wider">
                  Other
                </span>
              </div>
              {otherResults.map((result, idx) => (
                <ResultRow
                  key={`o-${idx}`}
                  result={result}
                  onLog={logEntry}
                />
              ))}
            </div>
          )}

          {/* Manual entry link */}
          <div className="border-t border-warm-border">
            <button
              onClick={() => {
                setShowResults(false);
                setShowManualForm(true);
                setManualForm((f) => ({ ...f, title: query }));
              }}
              className="w-full px-4 py-3 text-sm text-coral hover:bg-warm-surface-hover transition-colors text-left"
            >
              Can&apos;t find it? Add manually &rarr;
            </button>
          </div>
        </div>
      )}

      {/* No results state */}
      {showResults && results.length === 0 && query.trim().length >= 2 && !loading && (
        <div
          ref={dropdownRef}
          className="absolute z-50 top-full mt-2 w-full bg-warm-surface border border-warm-border rounded-xl shadow-lg overflow-hidden animate-slide-down p-4"
        >
          <p className="text-sm text-warm-text-secondary text-center">
            No results found.
          </p>
          <button
            onClick={() => {
              setShowResults(false);
              setShowManualForm(true);
              setManualForm((f) => ({ ...f, title: query }));
            }}
            className="w-full mt-2 text-sm text-coral hover:underline text-center"
          >
            Log it manually?
          </button>
        </div>
      )}

      {/* Manual entry form */}
      {showManualForm && (
        <div
          ref={dropdownRef}
          className="absolute z-50 top-full mt-2 w-full bg-warm-surface border border-warm-border rounded-xl shadow-lg p-4 animate-scale-in space-y-3"
        >
          <h3 className="text-sm font-semibold text-warm-text">Add manually</h3>
          <input
            type="text"
            value={manualForm.title}
            onChange={(e) =>
              setManualForm((f) => ({ ...f, title: e.target.value }))
            }
            placeholder="Title (required)"
            autoFocus
            className="w-full px-3 py-2 border border-warm-border rounded-lg text-sm focus-ring"
          />
          <div className="grid grid-cols-3 gap-1.5">
            {MEDIA_TYPES_FOR_PICKER.map((type) => (
              <button
                key={type}
                onClick={() =>
                  setManualForm((f) => ({ ...f, media_type: type }))
                }
                className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  manualForm.media_type === type
                    ? "text-white"
                    : "border border-warm-border text-warm-text-secondary"
                }`}
                style={
                  manualForm.media_type === type
                    ? {
                        backgroundColor: MEDIA_TYPE_COLORS[type],
                      }
                    : undefined
                }
              >
                {MEDIA_TYPE_LABELS[type]}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={manualForm.creator}
              onChange={(e) =>
                setManualForm((f) => ({ ...f, creator: e.target.value }))
              }
              placeholder="Creator (optional)"
              className="flex-1 px-3 py-2 border border-warm-border rounded-lg text-sm focus-ring"
            />
            <input
              type="number"
              value={manualForm.year}
              onChange={(e) =>
                setManualForm((f) => ({ ...f, year: e.target.value }))
              }
              placeholder="Year"
              className="w-20 px-3 py-2 border border-warm-border rounded-lg text-sm focus-ring"
            />
          </div>
          <textarea
            value={manualForm.note}
            onChange={(e) =>
              setManualForm((f) => ({ ...f, note: e.target.value }))
            }
            maxLength={280}
            placeholder="Note (optional)"
            className="w-full px-3 py-2 border border-warm-border rounded-lg text-sm focus-ring resize-none h-16"
          />
          <div className="flex justify-between items-center">
            <button
              onClick={() => setShowManualForm(false)}
              className="text-sm text-warm-text-secondary hover:text-warm-text"
            >
              Cancel
            </button>
            <button
              onClick={submitManualEntry}
              disabled={!manualForm.title.trim()}
              className="px-4 py-2 bg-coral text-white text-sm font-medium rounded-lg hover:bg-coral-hover transition-colors disabled:opacity-40"
            >
              + Log
            </button>
          </div>
        </div>
      )}

      {/* Note prompt */}
      {notePrompt && (
        <div className="absolute z-50 top-full mt-2 w-full bg-warm-surface border border-coral/20 rounded-xl shadow-lg p-4 animate-scale-in">
          <p className="text-sm text-warm-text-secondary mb-2">
            Add a note?{" "}
            <span className="text-warm-text-tertiary">(optional)</span>
          </p>
          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            maxLength={280}
            placeholder={NOTE_PLACEHOLDERS[notePrompt.result.media_type]}
            autoFocus
            className="w-full p-3 border border-warm-border rounded-lg text-sm placeholder:text-warm-text-tertiary focus-ring resize-none h-20"
          />
          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-warm-text-tertiary">
              {noteText.length}/280
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setNotePrompt(null);
                  setNoteText("");
                }}
                className="px-3 py-1.5 text-sm text-warm-text-secondary hover:text-warm-text transition-colors"
              >
                Skip
              </button>
              <button
                onClick={saveNote}
                className="px-3 py-1.5 bg-coral text-white text-sm font-medium rounded-lg hover:bg-coral-hover transition-colors"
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

function ResultRow({
  result,
  onLog,
}: {
  result: SearchResult;
  onLog: (r: SearchResult) => void;
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 hover:bg-warm-surface-hover transition-colors border-b border-warm-border/50 last:border-0">
      {result.thumbnail_url ? (
        <Image
          src={result.thumbnail_url}
          alt=""
          width={40}
          height={56}
          className="rounded-lg object-cover shrink-0"
          style={{ width: 40, height: 56 }}
          unoptimized
        />
      ) : (
        <div className="w-[40px] h-[56px] bg-warm-bg rounded-lg shrink-0 flex items-center justify-center">
          <Search size={16} className="text-warm-text-tertiary" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate text-warm-text">
          {result.title}
        </p>
        <p className="text-xs text-warm-text-secondary truncate">
          {[result.creator, result.year].filter(Boolean).join(" \u00b7 ")}
        </p>
      </div>
      <MediaBadge type={result.media_type} />
      <button
        onClick={() => onLog(result)}
        className="shrink-0 w-8 h-8 rounded-full bg-coral text-white hover:bg-coral-hover transition-all flex items-center justify-center"
      >
        <Plus size={18} />
      </button>
    </div>
  );
}
