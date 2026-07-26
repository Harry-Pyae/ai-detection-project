import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { withSecurity } from "@/lib/security/withSecurity";
import { z } from "zod";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

async function getSession() {
  const cookieStore = await cookies();
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() { return cookieStore.getAll(); },
      setAll(cookiesToSet) {
        try { cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options)); } catch {}
      },
    },
  });
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

async function getSupabase() {
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() { return cookieStore.getAll(); },
      setAll(cookiesToSet) {
        try { cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options)); } catch {}
      },
    },
  });
}

async function _GET(...args) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await getSupabase();

  const { data, error } = await supabase
    .from("quiz_history")
    .select("*")
    .eq("user_id", session.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const latest = data?.[0] || null;

  const totals = (data || []).reduce(
    (acc, entry) => ({
      score: acc.score + (entry.score || 0),
      total: acc.total + (entry.total || 0),
    }),
    { score: 0, total: 0 }
  );

  return NextResponse.json({ history: data || [], streak: latest?.streak || 0, bestStreak: latest?.best_streak || 0, totalScore: totals.score, totalPossible: totals.total });
}

const PostSchema = z.object({
  score: z.number().int().min(0).max(100),
  total: z.number().int().min(1).max(100),
  answers: z.record(z.any()),
  questionIds: z.array(z.number()),
  streak: z.number().int().min(0).optional(),
  bestStreak: z.number().int().min(0).optional(),
});

async function _POST(request, ...args) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await getSupabase();
  const body = await request.json();

  const { data, error } = await supabase
    .from("quiz_history")
    .insert({
      user_id: session.user.id,
      score: body.score || 0,
      total: body.total || 0,
      answers: body.answers || {},
      question_ids: body.questionIds || [],
      streak: body.streak || 0,
      best_streak: body.bestStreak || 0,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ history: data });
}

const DeleteSchema = z.object({
  id: z.string().uuid(),
});

async function _DELETE(request, ...args) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await getSupabase();
  const { id } = await request.json();

  const { error } = await supabase
    .from("quiz_history")
    .delete()
    .eq("id", id)
    .eq("user_id", session.user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

export const GET = withSecurity()(_GET);
export const POST = withSecurity({ schema: PostSchema })(_POST);
export const DELETE = withSecurity({ schema: DeleteSchema })(_DELETE);
