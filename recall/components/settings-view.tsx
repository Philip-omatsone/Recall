"use client";

import { useState, useEffect } from "react";
import {
  LogOut,
  Key,
  Music,
  Youtube,
  Save,
  Check,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase";

export function SettingsView() {
  const [tmdbKey, setTmdbKey] = useState("");
  const [savedTmdbKey, setSavedTmdbKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch("/api/settings");
        if (res.ok) {
          const data = await res.json();
          if (data.settings?.tmdb_api_key) {
            setTmdbKey(data.settings.tmdb_api_key);
            setSavedTmdbKey(data.settings.tmdb_api_key);
          }
        }
      } catch {
        // Failed silently
      }
      setLoading(false);
    }
    fetchSettings();
  }, []);

  async function saveTmdbKey() {
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tmdb_api_key: tmdbKey }),
      });
      if (res.ok) {
        setSavedTmdbKey(tmdbKey);
        toast.success("TMDB API key saved");
      }
    } catch {
      toast.error("Failed to save");
    }
    setSaving(false);
  }

  async function handleSignOut() {
    setSigningOut(true);
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-warm-text-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* TMDB API Key */}
      <div className="bg-warm-surface border border-warm-border rounded-xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <Key size={16} className="text-warm-gold" />
          <h3 className="font-medium">TMDB API Key</h3>
        </div>
        <p className="text-sm text-warm-text-muted mb-3">
          Add your own TMDB API key for movie and TV search. Get one free at{" "}
          <a
            href="https://www.themoviedb.org/settings/api"
            target="_blank"
            rel="noopener noreferrer"
            className="text-warm-gold hover:text-warm-gold-light underline"
          >
            themoviedb.org
          </a>
        </p>
        <div className="flex gap-2">
          <input
            type="password"
            value={tmdbKey}
            onChange={(e) => setTmdbKey(e.target.value)}
            placeholder="Enter your TMDB API key"
            className="flex-1 px-3 py-2 bg-warm-bg border border-warm-border rounded-lg text-sm text-warm-text placeholder:text-warm-text-muted/40 focus-ring"
          />
          <button
            onClick={saveTmdbKey}
            disabled={saving || tmdbKey === savedTmdbKey}
            className="px-4 py-2 bg-warm-gold text-warm-bg text-sm font-medium rounded-lg hover:bg-warm-gold-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            {saving ? (
              <Loader2 size={14} className="animate-spin" />
            ) : tmdbKey === savedTmdbKey && savedTmdbKey ? (
              <Check size={14} />
            ) : (
              <Save size={14} />
            )}
            {tmdbKey === savedTmdbKey && savedTmdbKey ? "Saved" : "Save"}
          </button>
        </div>
      </div>

      {/* Spotify connection (stub) */}
      <div className="bg-warm-surface border border-warm-border rounded-xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <Music size={16} className="text-media-music" />
          <h3 className="font-medium">Spotify</h3>
        </div>
        <p className="text-sm text-warm-text-muted mb-3">
          Connect your Spotify account to search and log music directly from
          your listening history.
        </p>
        <button
          disabled
          className="px-4 py-2 bg-[#1DB954]/20 text-[#1DB954] text-sm font-medium rounded-lg border border-[#1DB954]/30 opacity-60 cursor-not-allowed"
        >
          Connect Spotify (Coming soon)
        </button>
      </div>

      {/* YouTube connection (stub) */}
      <div className="bg-warm-surface border border-warm-border rounded-xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <Youtube size={16} className="text-media-youtube" />
          <h3 className="font-medium">YouTube</h3>
        </div>
        <p className="text-sm text-warm-text-muted mb-3">
          Connect your YouTube account to search and log videos you&apos;ve
          watched.
        </p>
        <button
          disabled
          className="px-4 py-2 bg-red-500/20 text-red-400 text-sm font-medium rounded-lg border border-red-500/30 opacity-60 cursor-not-allowed"
        >
          Connect YouTube (Coming soon)
        </button>
      </div>

      {/* Sign out */}
      <div className="pt-4 border-t border-warm-border">
        <button
          onClick={handleSignOut}
          disabled={signingOut}
          className="flex items-center gap-2 text-sm text-warm-text-muted hover:text-red-400 transition-colors disabled:opacity-50"
        >
          <LogOut size={16} />
          {signingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </div>
  );
}
