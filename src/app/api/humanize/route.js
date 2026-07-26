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
    .from("humanize_history")
    .select("*")
    .eq("user_id", session.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ history: data || [] });
}

const PostSchema = z.object({
  title: z.string().max(200).optional(),
  tone: z.string().max(50).optional(),
  selectedTone: z.string().max(50).optional(),
  originalText: z.string().max(100000),
  humanizedText: z.string().max(100000).optional(),
});

async function _POST(request, ...args) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await getSupabase();
  const body = await request.json();

  const { data, error } = await supabase
    .from("humanize_history")
    .insert({
      user_id: session.user.id,
      title: body.title || "Humanized text",
      tone: body.tone || "Natural",
      selected_tone: body.selectedTone || "natural",
      original_text: body.originalText || "",
      humanized_text: body.humanizedText || "",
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
    .from("humanize_history")
    .delete()
    .eq("id", id)
    .eq("user_id", session.user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

export const GET = withSecurity()(_GET);
export const POST = withSecurity({ schema: PostSchema, sizeLimit: 524_288 })(_POST);
export const DELETE = withSecurity({ schema: DeleteSchema })(_DELETE);
