export type MediaType =
  | "book"
  | "film"
  | "tv"
  | "podcast"
  | "music"
  | "youtube"
  | "article"
  | "live"
  | "other";

export interface MediaEntry {
  id: string;
  user_id: string;
  title: string;
  creator: string | null;
  media_type: MediaType;
  year: number | null;
  thumbnail_url: string | null;
  source_url: string | null;
  external_id: string | null;
  note: string | null;
  rating: number | null;
  created_at: string;
  updated_at: string;
}

export interface SearchResult {
  title: string;
  creator: string | null;
  media_type: MediaType;
  year: number | null;
  thumbnail_url: string | null;
  source_url: string | null;
  external_id: string | null;
}

export interface UserSettings {
  user_id: string;
  tmdb_api_key: string | null;
  spotify_access_token: string | null;
  spotify_refresh_token: string | null;
  spotify_token_expires_at: string | null;
  youtube_access_token: string | null;
  youtube_refresh_token: string | null;
  youtube_token_expires_at: string | null;
  updated_at: string;
}

export const MEDIA_TYPE_COLORS: Record<MediaType, string> = {
  book: "#f59e0b",
  film: "#ef4444",
  tv: "#6366f1",
  podcast: "#22c55e",
  music: "#8b5cf6",
  youtube: "#f97316",
  article: "#14b8a6",
  live: "#eab308",
  other: "#6b7280",
};

export const MEDIA_TYPE_LABELS: Record<MediaType, string> = {
  book: "Book",
  film: "Film",
  tv: "TV Show",
  podcast: "Podcast",
  music: "Music",
  youtube: "YouTube",
  article: "Article",
  live: "Live Event",
  other: "Other",
};

export const NOTE_PLACEHOLDERS: Record<MediaType, string> = {
  book: "What's the one idea you'll remember?",
  film: "How did it make you feel?",
  podcast: "What surprised you?",
  music: "When/where did you listen?",
  youtube: "Why was this worth watching?",
  tv: "What kept you watching?",
  article: "What was the key takeaway?",
  live: "What was the atmosphere like?",
  other: "What will you want to remember?",
};
