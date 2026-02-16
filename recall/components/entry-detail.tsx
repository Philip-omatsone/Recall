"use client";

import { useState } from "react";
import Image from "next/image";
import { X, ExternalLink, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { MediaEntry } from "@/lib/types";
import { NOTE_PLACEHOLDERS } from "@/lib/types";
import { MediaBadge } from "./media-badge";
import { StarRating } from "./star-rating";

interface EntryDetailProps {
  entry: MediaEntry;
  onClose: () => void;
  onUpdated: () => void;
  onDeleted: () => void;
}

export function EntryDetail({
  entry,
  onClose,
  onUpdated,
  onDeleted,
}: EntryDetailProps) {
  const [note, setNote] = useState(entry.note || "");
  const [rating, setRating] = useState<number | null>(entry.rating);
  const [editingNote, setEditingNote] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);

  const date = new Date(entry.created_at);

  async function saveChanges(newNote?: string, newRating?: number | null) {
    setSaving(true);
    try {
      const body: Record<string, unknown> = { id: entry.id };
      if (newNote !== undefined) body.note = newNote || null;
      if (newRating !== undefined) body.rating = newRating;

      const res = await fetch("/api/entries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        toast.success("Updated");
        onUpdated();
      }
    } catch {
      toast.error("Failed to update");
    }
    setSaving(false);
  }

  async function handleDelete() {
    try {
      const res = await fetch(`/api/entries?id=${entry.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Deleted");
        onDeleted();
        onClose();
      }
    } catch {
      toast.error("Failed to delete");
    }
  }

  function handleRatingChange(newRating: number | null) {
    setRating(newRating);
    saveChanges(undefined, newRating);
  }

  // Determine source link label
  let sourceLabel = "View source";
  if (entry.source_url) {
    if (entry.source_url.includes("themoviedb.org")) sourceLabel = "View on TMDB";
    else if (entry.source_url.includes("openlibrary.org"))
      sourceLabel = "View on Open Library";
    else if (entry.source_url.includes("youtube.com"))
      sourceLabel = "View on YouTube";
    else if (entry.source_url.includes("spotify.com"))
      sourceLabel = "View on Spotify";
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-warm-surface border border-warm-border rounded-t-2xl md:rounded-2xl w-full md:max-w-md max-h-[90vh] overflow-y-auto animate-slide-up-modal shadow-xl">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-warm-bg transition-colors z-10"
        >
          <X size={20} className="text-warm-text-secondary" />
        </button>

        {/* Thumbnail */}
        {entry.thumbnail_url && (
          <div className="relative w-full aspect-[2/3] max-h-[300px] overflow-hidden rounded-t-2xl">
            <Image
              src={entry.thumbnail_url}
              alt={entry.title}
              fill
              className="object-cover"
              unoptimized
            />
            <div className="absolute inset-0 bg-gradient-to-t from-warm-surface via-transparent to-transparent" />
          </div>
        )}

        <div className="p-6 space-y-4">
          {/* Title & creator */}
          <div>
            <h2 className="font-serif text-2xl leading-tight text-warm-text">
              {entry.title}
            </h2>
            {entry.creator && (
              <p className="text-warm-text-secondary mt-1">
                {entry.creator}
                {entry.year ? ` \u00b7 ${entry.year}` : ""}
              </p>
            )}
          </div>

          {/* Badges row */}
          <div className="flex items-center flex-wrap gap-2">
            <MediaBadge type={entry.media_type} size="md" />
            <span className="text-sm text-warm-text-tertiary">
              Logged on{" "}
              {date.toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>

          {/* Rating */}
          <div>
            <p className="text-xs text-warm-text-secondary mb-1.5 font-medium">
              Rating
            </p>
            <StarRating
              rating={rating}
              onChange={handleRatingChange}
              size={24}
            />
          </div>

          {/* Note */}
          <div>
            <p className="text-xs text-warm-text-secondary mb-1.5 font-medium">
              Note
            </p>
            {editingNote ? (
              <div>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={280}
                  placeholder={NOTE_PLACEHOLDERS[entry.media_type]}
                  autoFocus
                  className="w-full p-3 border border-warm-border rounded-lg text-sm placeholder:text-warm-text-tertiary focus-ring resize-none h-24"
                />
                <div className="flex justify-between items-center mt-1.5">
                  <span className="text-xs text-warm-text-tertiary">
                    {note.length}/280
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingNote(false);
                        setNote(entry.note || "");
                      }}
                      className="px-3 py-1 text-xs text-warm-text-secondary hover:text-warm-text"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => {
                        saveChanges(note);
                        setEditingNote(false);
                      }}
                      disabled={saving}
                      className="px-3 py-1 bg-coral text-white text-xs font-medium rounded-lg hover:bg-coral-hover transition-colors disabled:opacity-50"
                    >
                      Save
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setEditingNote(true)}
                className="w-full text-left p-3 bg-warm-bg border border-warm-border rounded-lg text-sm min-h-[48px] hover:border-coral/30 transition-colors"
              >
                {note ? (
                  <span className="italic text-warm-text-secondary">
                    &ldquo;{note}&rdquo;
                  </span>
                ) : (
                  <span className="text-warm-text-tertiary">
                    Tap to add a note...
                  </span>
                )}
              </button>
            )}
          </div>

          {/* Source link */}
          {entry.source_url && (
            <a
              href={entry.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-coral hover:text-coral-hover transition-colors"
            >
              <ExternalLink size={14} />
              {sourceLabel} &rarr;
            </a>
          )}

          {/* Delete */}
          <div className="pt-4 border-t border-warm-border">
            {confirmDelete ? (
              <div className="flex items-center justify-between">
                <p className="text-sm text-red-500">Are you sure?</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="px-3 py-1.5 text-sm text-warm-text-secondary hover:text-warm-text"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDelete}
                    className="px-3 py-1.5 bg-red-50 text-red-600 text-sm font-medium rounded-lg hover:bg-red-100 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setConfirmDelete(true)}
                className="flex items-center gap-2 text-sm text-warm-text-tertiary hover:text-red-500 transition-colors"
              >
                <Trash2 size={14} />
                Delete entry
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
