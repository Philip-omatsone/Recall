import { createServerSupabaseClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import type { SearchResult } from "@/lib/types";

async function fetchYouTubeOEmbed(url: string): Promise<SearchResult | null> {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`
    );
    if (!res.ok) return null;
    const data = await res.json();

    // Extract video ID for thumbnail
    const videoIdMatch = url.match(
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&?/]+)/
    );
    const videoId = videoIdMatch?.[1];

    return {
      title: data.title || "YouTube Video",
      creator: data.author_name || null,
      media_type: "youtube",
      year: null,
      thumbnail_url: videoId
        ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
        : null,
      source_url: url,
      external_id: videoId ? `yt:${videoId}` : null,
    };
  } catch {
    return null;
  }
}

async function fetchSpotifyOEmbed(url: string): Promise<SearchResult | null> {
  try {
    const res = await fetch(
      `https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`
    );
    if (!res.ok) return null;
    const data = await res.json();

    return {
      title: data.title || "Spotify Track",
      creator: null,
      media_type: "music",
      year: null,
      thumbnail_url: data.thumbnail_url || null,
      source_url: url,
      external_id: null,
    };
  } catch {
    return null;
  }
}

async function fetchOpenGraph(url: string): Promise<SearchResult | null> {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "RecallBot/1.0",
      },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const html = await res.text();

    const titleMatch =
      html.match(/<meta\s+property="og:title"\s+content="([^"]+)"/) ||
      html.match(/<meta\s+content="([^"]+)"\s+property="og:title"/) ||
      html.match(/<title>([^<]+)<\/title>/);
    const imageMatch =
      html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/) ||
      html.match(/<meta\s+content="([^"]+)"\s+property="og:image"/);

    const title = titleMatch?.[1] || url;

    return {
      title,
      creator: null,
      media_type: "article",
      year: null,
      thumbnail_url: imageMatch?.[1] || null,
      source_url: url,
      external_id: null,
    };
  } catch {
    return null;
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

  const url = request.nextUrl.searchParams.get("url");
  if (!url) {
    return NextResponse.json({ error: "URL is required" }, { status: 400 });
  }

  let result: SearchResult | null = null;

  if (url.includes("youtube.com") || url.includes("youtu.be")) {
    result = await fetchYouTubeOEmbed(url);
  } else if (url.includes("open.spotify.com")) {
    result = await fetchSpotifyOEmbed(url);
  } else {
    result = await fetchOpenGraph(url);
  }

  if (!result) {
    return NextResponse.json({ error: "Could not fetch URL info" }, { status: 404 });
  }

  return NextResponse.json({ result });
}
