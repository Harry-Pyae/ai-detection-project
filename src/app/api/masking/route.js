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

async function _GET() {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await getSupabase();

  const { data, error } = await supabase
    .from("masking_history")
    .select("*")
    .eq("user_id", session.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ history: data });
}

const PostSchema = z.object({
  title: z.string().max(200).optional(),
  originalImageUrl: z.string().url().max(2000).nullable().optional(),
  originalImagePath: z.string().max(500).nullable().optional(),
  maskedImageUrl: z.string().url().max(2000).nullable().optional(),
  maskedImagePath: z.string().max(500).nullable().optional(),
});

async function _POST(request, ...args) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await getSupabase();
  const body = await request.json();

  const { data, error } = await supabase
    .from("masking_history")
    .insert({
      user_id: session.user.id,
      title: body.title || "Image masking",
      strength: body.strength || "balanced",
      original_image_url: body.originalImageUrl || null,
      original_image_path: body.originalImagePath || null,
      masked_image_url: body.maskedImageUrl || null,
      masked_image_path: body.maskedImagePath || null,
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
    .from("masking_history")
    .delete()
    .eq("id", id)
    .eq("user_id", session.user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

export const GET = withSecurity()(_GET);
export const POST = withSecurity({ schema: PostSchema, sizeLimit: 2_097_152 })(_POST);
export const DELETE = withSecurity({ schema: DeleteSchema })(_DELETE);
