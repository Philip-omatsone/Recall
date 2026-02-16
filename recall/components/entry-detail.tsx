"use client";

import { useState } from "react";
import Image from "next/image";
import {
  X,
  ExternalLink,
  Trash2,
  Calendar,
} from "lucide-react";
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

  async function saveChanges(
    newNote?: string,
    newRating?: number | null
  ) {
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-warm-surface border border-warm-border rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto animate-scale-in shadow-2xl">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-warm-bg transition-colors z-10"
        >
          <X size={20} className="text-warm-text-muted" />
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
            <h2 className="font-serif text-2xl font-semibold leading-tight">
              {entry.title}
            </h2>
            {entry.creator && (
              <p className="text-warm-text-muted mt-1">{entry.creator}</p>
            )}
          </div>

          {/* Badges row */}
          <div className="flex items-center flex-wrap gap-2">
            <MediaBadge type={entry.media_type} size="md" />
            {entry.year && (
              <span className="text-sm text-warm-text-muted">{entry.year}</span>
            )}
            <span className="flex items-center gap-1 text-sm text-warm-text-muted">
              <Calendar size={14} />
              {date.toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>

          {/* Rating */}
          <div>
            <p className="text-xs text-warm-text-muted mb-1.5">Rating</p>
            <StarRating rating={rating} onChange={handleRatingChange} size={24} />
          </div>

          {/* Note */}
          <div>
            <p className="text-xs text-warm-text-muted mb-1.5">Note</p>
            {editingNote ? (
              <div>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={280}
                  placeholder={NOTE_PLACEHOLDERS[entry.media_type]}
                  autoFocus
                  className="w-full p-3 bg-warm-bg border border-warm-border rounded-lg text-sm text-warm-text placeholder:text-warm-text-muted/40 focus-ring resize-none h-24"
                />
                <div className="flex justify-between items-center mt-1.5">
                  <span className="text-xs text-warm-text-muted">
                    {note.length}/280
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingNote(false);
                        setNote(entry.note || "");
                      }}
                      className="px-3 py-1 text-xs text-warm-text-muted hover:text-warm-text"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => {
                        saveChanges(note);
                        setEditingNote(false);
                      }}
                      disabled={saving}
                      className="px-3 py-1 bg-warm-gold text-warm-bg text-xs font-medium rounded-md hover:bg-warm-gold-light transition-colors disabled:opacity-50"
                    >
                      Save
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setEditingNote(true)}
                className="w-full text-left p-3 bg-warm-bg/50 border border-warm-border/50 rounded-lg text-sm min-h-[48px] hover:border-warm-gold/30 transition-colors"
              >
                {note ? (
                  <span className="italic text-warm-text/80">&ldquo;{note}&rdquo;</span>
                ) : (
                  <span className="text-warm-text-muted/50">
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
              className="flex items-center gap-2 text-sm text-warm-gold hover:text-warm-gold-light transition-colors"
            >
              <ExternalLink size={14} />
              View source
            </a>
          )}

          {/* Delete */}
          <div className="pt-4 border-t border-warm-border">
            {confirmDelete ? (
              <div className="flex items-center justify-between">
                <p className="text-sm text-red-400">Delete this entry?</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="px-3 py-1.5 text-sm text-warm-text-muted hover:text-warm-text"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDelete}
                    className="px-3 py-1.5 bg-red-500/20 text-red-400 text-sm font-medium rounded-md hover:bg-red-500/30 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setConfirmDelete(true)}
                className="flex items-center gap-2 text-sm text-warm-text-muted hover:text-red-400 transition-colors"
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
