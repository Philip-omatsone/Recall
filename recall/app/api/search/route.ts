import { createServerSupabaseClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import type { SearchResult } from "@/lib/types";

const DEFAULT_TMDB_KEY = process.env.TMDB_API_KEY || "";

async function searchTMDB(
  query: string,
  apiKey: string
): Promise<SearchResult[]> {
  if (!apiKey) return [];

  try {
    const res = await fetch(
      `https://api.themoviedb.org/3/search/multi?api_key=${apiKey}&query=${encodeURIComponent(query)}&page=1`,
      { next: { revalidate: 300 } }
    );
    if (!res.ok) return [];
    const data = await res.json();

    return (data.results || [])
      .filter(
        (r: Record<string, unknown>) =>
          r.media_type === "movie" || r.media_type === "tv"
      )
      .slice(0, 5)
      .map((r: Record<string, string | number | null>) => ({
        title: (r.title || r.name || "Unknown") as string,
        creator: null,
        media_type: r.media_type === "movie" ? "film" : "tv",
        year: (r.release_date || r.first_air_date || "")
          ? parseInt(
              ((r.release_date || r.first_air_date) as string).substring(0, 4)
            ) || null
          : null,
        thumbnail_url: r.poster_path
          ? `https://image.tmdb.org/t/p/w200${r.poster_path}`
          : null,
        source_url: r.media_type === "movie"
          ? `https://www.themoviedb.org/movie/${r.id}`
          : `https://www.themoviedb.org/tv/${r.id}`,
        external_id: `tmdb:${r.id}`,
      })) as SearchResult[];
  } catch {
    return [];
  }
}

async function searchOpenLibrary(query: string): Promise<SearchResult[]> {
  try {
    const res = await fetch(
      `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=5`,
      { next: { revalidate: 300 } }
    );
    if (!res.ok) return [];
    const data = await res.json();

    return (data.docs || []).slice(0, 5).map(
      (doc: Record<string, string | string[] | number>) => ({
        title: doc.title as string,
        creator: Array.isArray(doc.author_name)
          ? doc.author_name[0]
          : (doc.author_name as string) || null,
        media_type: "book" as const,
        year: (doc.first_publish_year as number) || null,
        thumbnail_url: doc.cover_i
          ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
          : null,
        source_url: doc.key
          ? `https://openlibrary.org${doc.key}`
          : null,
        external_id: doc.key ? `ol:${doc.key}` : null,
      })
    ) as SearchResult[];
  } catch {
    return [];
  }
}

export async function GET(request: NextRequest) {
  const supabase = createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const query = request.nextUrl.searchParams.get("q");
  if (!query || query.trim().length < 2) {
    return NextResponse.json({ results: [] });
  }

  // Check for user-specific TMDB key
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
    // No custom key, use default
  }

  const [tmdbResults, bookResults] = await Promise.all([
    searchTMDB(query.trim(), tmdbKey),
    searchOpenLibrary(query.trim()),
  ]);

  const results = [...tmdbResults, ...bookResults];

  return NextResponse.json({ results });
}
