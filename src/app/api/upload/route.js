import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { withSecurity } from "@/lib/security/withSecurity";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

async function getSession() {
  const cookieStore = await cookies();
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {}
      },
    },
  });

  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session;
}

async function _POST(request, ...args) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const bucket = formData.get("bucket") || "analysis-images";

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const cookieStore = await cookies();
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {}
      },
    },
  });

  const ext = file.name?.split(".").pop() || "jpg";
  const filePath = `${session.user.id}/${Date.now()}.${ext}`;

  const bytes = await file.arrayBuffer();
  const buffer = new Uint8Array(bytes);

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(filePath, buffer, {
      contentType: file.type || "image/jpeg",
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  if (bucket === "analysis-images") {
    await supabase.storage.updateBucket(bucket, { public: true }).catch(() => {});
  }

  const { data: signedData } = await supabase.storage
    .from(bucket)
    .createSignedUrl(filePath, 60 * 60 * 24 * 365 * 10)
    .catch(() => ({ data: null }));

  const publicUrl = signedData?.signedUrl;

  if (bucket === "avatars") {
    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(filePath);
    await supabase
      .from("profiles")
      .update({ avatar_url: urlData.publicUrl })
      .eq("id", session.user.id);
  }

  return NextResponse.json({
    url: publicUrl,
    path: filePath,
  });
}

export const POST = withSecurity({ sizeLimit: 10_485_760 })(_POST);
