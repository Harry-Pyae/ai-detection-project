import { NextResponse } from "next/server";
import { withSecurity } from "@/lib/security/withSecurity";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

async function _GET(...args) {
  const { cookies } = await import("next/headers");
  const { createServerClient } = await import("@supabase/ssr");

  const cookieStore = await cookies();
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() { return cookieStore.getAll(); },
      setAll(cookiesToSet) {
        try { cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options)); } catch {}
      },
    },
  });

  const { data, error } = await supabase
    .from("quiz_history")
    .select("user_id, score, total, streak, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const userMap = {};
  for (const entry of data || []) {
    if (!userMap[entry.user_id]) {
      userMap[entry.user_id] = { totalScore: 0, totalPossible: 0, bestStreak: 0, bestScore: 0, bestTotal: 0, quizCount: 0 };
    }
    const u = userMap[entry.user_id];
    u.totalScore += entry.score;
    u.totalPossible += entry.total;
    u.quizCount += 1;
    if (entry.streak > u.bestStreak) u.bestStreak = entry.streak;
    if (entry.total > 0 && entry.score / entry.total > (u.bestTotal > 0 ? u.bestScore / u.bestTotal : 0)) {
      u.bestScore = entry.score;
      u.bestTotal = entry.total;
    }
  }

  const userIds = Object.keys(userMap);

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, avatar_url")
    .in("id", userIds);

  const profileMap = {};
  for (const p of profiles || []) {
    profileMap[p.id] = p;
  }

  const mapped = userIds.map((id) => {
    const u = userMap[id];
    const p = profileMap[id] || {};
    const pct = u.totalPossible > 0 ? Math.round((u.totalScore / u.totalPossible) * 100) : 0;
    return {
      userId: id,
      name: p.full_name || "Anonymous",
      avatarUrl: p.avatar_url || null,
      totalScore: u.totalScore,
      totalPossible: u.totalPossible,
      percentage: pct,
      bestStreak: u.bestStreak,
      quizzesTaken: u.quizCount,
    };
  });

  const scoreLeaderboard = [...mapped].sort((a, b) => b.totalScore - a.totalScore || b.percentage - a.percentage).slice(0, 10);
  const streakLeaderboard = [...mapped].sort((a, b) => b.bestStreak - a.bestStreak || b.totalScore - a.totalScore).slice(0, 10);

  return NextResponse.json({ leaderboard: scoreLeaderboard, streakLeaderboard });
}

export const GET = withSecurity()(_GET);
