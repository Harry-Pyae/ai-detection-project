import { createClient } from "@/lib/supabase/middleware";

const ALLOWED_ORIGINS = [
  "http://localhost:3000",
  process.env.NEXT_PUBLIC_SITE_URL,
].filter(Boolean);

function addSecurityHeaders(response) {
  const headers = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "X-XSS-Protection": "0",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(self), geolocation=()",
    "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  };
  for (const [key, value] of Object.entries(headers)) {
    response.headers.set(key, value);
  }
  return response;
}

function csrfCheck(request) {
  if (["POST", "PUT", "DELETE", "PATCH"].includes(request.method)) {
    const origin = request.headers.get("origin");
    const referer = request.headers.get("referer");
    if (origin && !ALLOWED_ORIGINS.some((o) => origin.startsWith(o))) {
      return new Response("CSRF origin rejected", { status: 403 });
    }
    if (!origin && referer) {
      const refOrigin = new URL(referer).origin;
      if (!ALLOWED_ORIGINS.some((o) => refOrigin.startsWith(o))) {
        return new Response("CSRF referer rejected", { status: 403 });
      }
    }
  }
  return null;
}

export async function middleware(request) {
  const csrfResponse = csrfCheck(request);
  if (csrfResponse) return csrfResponse;

  const { supabaseResponse } = createClient(request);
  return addSecurityHeaders(supabaseResponse);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
