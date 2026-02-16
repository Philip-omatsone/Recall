import { createServerSupabaseClient } from "@/lib/supabase-server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1).toISOString();
  const startOfMonth = new Date(
    now.getFullYear(),
    now.getMonth(),
    1
  ).toISOString();
  const startOfLastMonth = new Date(
    now.getFullYear(),
    now.getMonth() - 1,
    1
  ).toISOString();
  const endOfLastMonth = new Date(
    now.getFullYear(),
    now.getMonth(),
    0,
    23,
    59,
    59
  ).toISOString();

  const oneYearAgo = new Date(now);
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  const dayStart = new Date(oneYearAgo);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(oneYearAgo);
  dayEnd.setHours(23, 59, 59, 999);

  const [
    allTimeRes,
    thisYearRes,
    thisMonthRes,
    lastMonthRes,
    topRatedRes,
    onThisDayRes,
    allEntriesRes,
  ] = await Promise.all([
    supabase
      .from("media_entries")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id),
    supabase
      .from("media_entries")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", startOfYear),
    supabase
      .from("media_entries")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", startOfMonth),
    supabase
      .from("media_entries")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", startOfLastMonth)
      .lte("created_at", endOfLastMonth),
    supabase
      .from("media_entries")
      .select("id, title, media_type, rating, thumbnail_url, creator")
      .eq("user_id", user.id)
      .eq("rating", 5)
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("media_entries")
      .select("id, title, media_type, thumbnail_url, created_at")
      .eq("user_id", user.id)
      .gte("created_at", dayStart.toISOString())
      .lte("created_at", dayEnd.toISOString()),
    supabase
      .from("media_entries")
      .select("media_type, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(500),
  ]);

  const dayOfWeekCounts: Record<string, number> = {};
  const typeCounts: Record<string, number> = {};
  const typeLastLogged: Record<string, string> = {};
  const monthlyCounts: Record<string, number> = {};

  (allEntriesRes.data || []).forEach(
    (entry: { media_type: string; created_at: string }) => {
      const d = new Date(entry.created_at);
      const day = d.toLocaleDateString("en-US", { weekday: "long" });
      dayOfWeekCounts[day] = (dayOfWeekCounts[day] || 0) + 1;
      typeCounts[entry.media_type] = (typeCounts[entry.media_type] || 0) + 1;
      if (!typeLastLogged[entry.media_type]) {
        typeLastLogged[entry.media_type] = entry.created_at;
      }

      const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthlyCounts[monthKey] = (monthlyCounts[monthKey] || 0) + 1;
    }
  );

  const mostActiveDay = Object.entries(dayOfWeekCounts).sort(
    (a, b) => b[1] - a[1]
  )[0]?.[0];

  const twoWeeksAgo = new Date(
    now.getTime() - 14 * 24 * 60 * 60 * 1000
  ).toISOString();
  const dormantTypes = Object.entries(typeLastLogged)
    .filter(([, lastDate]) => lastDate < twoWeeksAgo)
    .map(([type, lastDate]) => {
      const weeksAgo = Math.floor(
        (now.getTime() - new Date(lastDate).getTime()) /
          (7 * 24 * 60 * 60 * 1000)
      );
      return { type, weeksAgo };
    });

  // Build monthly array for chart
  const monthly: { month: string; count: number }[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-US", { month: "short" });
    monthly.push({ month: label, count: monthlyCounts[key] || 0 });
  }

  // Compute streak
  let streak = 0;
  const entries = allEntriesRes.data || [];
  if (entries.length > 0) {
    const dates = new Set(
      entries.map((e: { created_at: string }) =>
        new Date(e.created_at).toISOString().substring(0, 10)
      )
    );
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      const key = checkDate.toISOString().substring(0, 10);
      if (dates.has(key)) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }
  }

  // Build insights
  const insights: string[] = [];
  const allTimeCount = allTimeRes.count || 0;
  const thisYearCount = thisYearRes.count || 0;
  const thisMonthCount = thisMonthRes.count || 0;
  const lastMonthCount = lastMonthRes.count || 0;

  if (streak >= 3) {
    insights.push(`${streak}-day logging streak!`);
  }

  const bookCount = typeCounts["book"] || 0;
  if (bookCount > 0) {
    insights.push(
      `You've logged ${bookCount} book${bookCount !== 1 ? "s" : ""} total`
    );
  }

  if (mostActiveDay) {
    insights.push(`Most active day: ${mostActiveDay}s`);
  }

  dormantTypes.slice(0, 1).forEach((dt) => {
    insights.push(`No ${dt.type} logged in ${dt.weeksAgo} weeks`);
  });

  const monthTrend =
    thisMonthCount > lastMonthCount
      ? "up"
      : thisMonthCount < lastMonthCount
        ? "down"
        : "same";

  return NextResponse.json({
    allTimeCount,
    thisYearCount,
    thisMonthCount,
    lastMonthCount,
    monthTrend,
    topRated: topRatedRes.data || [],
    onThisDay: onThisDayRes.data || [],
    mostActiveDay: mostActiveDay || null,
    typeCounts,
    dormantTypes,
    monthly,
    streak,
    insights,
  });
}
