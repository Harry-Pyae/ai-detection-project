import { rateLimit } from "./rate-limit";
import { validate } from "./validate";
import { checkSizeLimit } from "./size-limit";

function getIp(request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-real-ip")
    || "unknown";
}

export function withSecurity({ schema, sizeLimit, rateLimitMax } = {}) {
  return function (handler) {
    return async function (request, ...args) {
      const ip = getIp(request);

      const rl = rateLimit(ip, rateLimitMax);
      if (!rl.allowed) {
        return Response.json(
          { error: "Too many requests", retryAfter: rl.retryAfter },
          { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
        );
      }

      const sl = checkSizeLimit(request.headers, sizeLimit);
      if (!sl.allowed) {
        return Response.json({ error: sl.message }, { status: 413 });
      }

      if (schema && (request.method === "POST" || request.method === "PUT" || request.method === "PATCH")) {
        try {
          const body = await request.clone().json();
          const v = validate(schema, body);
          if (!v.valid) {
            return Response.json({ error: "Validation failed", details: v.errors }, { status: 400 });
          }
        } catch {
          return Response.json({ error: "Invalid JSON body" }, { status: 400 });
        }
      }

      return handler(request, ...args);
    };
  };
}
