import { createServerSupabaseClient } from "@/lib/supabase-server";
import { NextResponse } from "next/server";
import type { SearchResult } from "@/lib/types";

const FALLBACK_SUGGESTIONS: SearchResult[] = [
  {
    title: "Dune: Part Two",
    creator: "Denis Villeneuve",
    media_type: "film",
    year: 2024,
    thumbnail_url: null,
    source_url: "https://www.themoviedb.org/movie/693134",
    external_id: "tmdb:693134",
  },
  {
    title: "Intermezzo",
    creator: "Sally Rooney",
    media_type: "book",
    year: 2024,
    thumbnail_url: null,
    source_url: null,
    external_id: null,
  },
  {
    title: "The Bear",
    creator: "FX",
    media_type: "tv",
    year: 2024,
    thumbnail_url: null,
    source_url: null,
    external_id: null,
  },
  {
    title: "GNX",
    creator: "Kendrick Lamar",
    media_type: "music",
    year: 2024,
    thumbnail_url: null,
    source_url: null,
    external_id: null,
  },
  {
    title: "Shogun",
    creator: "FX",
    media_type: "tv",
    year: 2024,
    thumbnail_url: null,
    source_url: null,
    external_id: null,
  },
  {
    title: "Iron Flame",
    creator: "Rebecca Yarros",
    media_type: "book",
    year: 2023,
    thumbnail_url: null,
    source_url: null,
    external_id: null,
  },
];

export async function GET() {
  const supabase = createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Try to get TMDB key
  const DEFAULT_TMDB_KEY = process.env.TMDB_API_KEY || "";
  let tmdbKey = DEFAULT_TMDB_KEY;

  try {
    const { data: settings } = await supabase
      .from("user_settings")
      .select("tmdb_api_key")
      .eq("user_id", user.id)
      .single();
    if (settings?.tmdb_api_key) {
      tmdbKey = settings.tmdb_api_key;
    }
  } catch {
    // Use default
  }

  if (tmdbKey) {
    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/trending/all/week?api_key=${tmdbKey}`,
        { next: { revalidate: 3600 } }
      );
      if (res.ok) {
        const data = await res.json();
        const results: SearchResult[] = (data.results || [])
          .filter(
            (r: Record<string, unknown>) =>
              r.media_type === "movie" || r.media_type === "tv"
          )
          .slice(0, 6)
          .map((r: Record<string, string | number | null>) => ({
            title: (r.title || r.name || "Unknown") as string,
            creator: null,
            media_type: r.media_type === "movie" ? "film" : "tv",
            year: (r.release_date || r.first_air_date || "")
              ? parseInt(
                  ((r.release_date || r.first_air_date) as string).substring(
                    0,
                    4
                  )
                ) || null
              : null,
            thumbnail_url: r.poster_path
              ? `https://image.tmdb.org/t/p/w200${r.poster_path}`
              : null,
            source_url:
              r.media_type === "movie"
                ? `https://www.themoviedb.org/movie/${r.id}`
                : `https://www.themoviedb.org/tv/${r.id}`,
            external_id: `tmdb:${r.id}`,
          }));

        return NextResponse.json({ suggestions: results });
      }
    } catch {
      // Fallback
    }
  }

  return NextResponse.json({ suggestions: FALLBACK_SUGGESTIONS });
}
