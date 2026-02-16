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
  Info,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase";

export function SettingsView() {
  const [tmdbKey, setTmdbKey] = useState("");
  const [savedTmdbKey, setSavedTmdbKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [email, setEmail] = useState("");

  const supabase = createClient();

  useEffect(() => {
    async function init() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user?.email) setEmail(user.email);

        const res = await fetch("/api/settings");
        if (res.ok) {
          const data = await res.json();
          if (data.settings?.tmdb_api_key) {
            setTmdbKey(data.settings.tmdb_api_key);
            setSavedTmdbKey(data.settings.tmdb_api_key);
          }
        }
      } catch {
        // Failed
      }
      setLoading(false);
    }
    init();
  }, [supabase.auth]);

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
        <Loader2 className="animate-spin text-warm-text-tertiary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Account */}
      <div className="bg-warm-surface border border-warm-border rounded-xl p-5">
        <h3 className="font-medium text-warm-text mb-1">Account</h3>
        <p className="text-sm text-warm-text-secondary">{email}</p>
      </div>

      {/* TMDB API Key */}
      <div className="bg-warm-surface border border-warm-border rounded-xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <Key size={16} className="text-coral" />
          <h3 className="font-medium">TMDB API Key</h3>
        </div>
        <p className="text-sm text-warm-text-secondary mb-3">
          Add your own TMDB API key for movie and TV search.{" "}
          <a
            href="https://www.themoviedb.org/settings/api"
            target="_blank"
            rel="noopener noreferrer"
            className="text-coral hover:text-coral-hover underline"
          >
            How to get one &rarr;
          </a>
        </p>
        <div className="flex gap-2">
          <input
            type="password"
            value={tmdbKey}
            onChange={(e) => setTmdbKey(e.target.value)}
            placeholder="Enter your TMDB API key"
            className="flex-1 px-3 py-2 border border-warm-border rounded-lg text-sm placeholder:text-warm-text-tertiary focus-ring"
          />
          <button
            onClick={saveTmdbKey}
            disabled={saving || tmdbKey === savedTmdbKey}
            className="px-4 py-2 bg-coral text-white text-sm font-medium rounded-lg hover:bg-coral-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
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

      {/* Connections */}
      <div className="bg-warm-surface border border-warm-border rounded-xl p-5 space-y-4">
        <h3 className="font-medium">Connections</h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Music size={16} className="text-media-music" />
            <span className="text-sm">Spotify</span>
          </div>
          <span className="text-xs text-warm-text-tertiary bg-warm-bg px-2 py-1 rounded">
            Coming soon
          </span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Youtube size={16} className="text-media-youtube" />
            <span className="text-sm">YouTube</span>
          </div>
          <span className="text-xs text-warm-text-tertiary bg-warm-bg px-2 py-1 rounded">
            Coming soon
          </span>
        </div>
      </div>

      {/* About */}
      <div className="bg-warm-surface border border-warm-border rounded-xl p-5">
        <div className="flex items-center gap-2 mb-2">
          <Info size={16} className="text-warm-text-tertiary" />
          <h3 className="font-medium">About</h3>
        </div>
        <p className="text-sm text-warm-text-secondary">
          Recall v1.0 &mdash; Your cultural diary
        </p>
      </div>

      {/* Sign out */}
      <div className="pt-2">
        <button
          onClick={handleSignOut}
          disabled={signingOut}
          className="flex items-center gap-2 text-sm text-warm-text-secondary hover:text-red-500 transition-colors disabled:opacity-50"
        >
          <LogOut size={16} />
          {signingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </div>
  );
}
