const ipMap = new Map();

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 60;

setInterval(() => {
  const now = Date.now();
  for (const [ip, entries] of ipMap) {
    const valid = entries.filter((t) => now - t < WINDOW_MS);
    if (valid.length === 0) ipMap.delete(ip);
    else ipMap.set(ip, valid);
  }
}, 30_000);

export function rateLimit(ip, max = MAX_REQUESTS, windowMs = WINDOW_MS) {
  if (!ip) return { allowed: true };
  const now = Date.now();
  const window = ipMap.get(ip) || [];
  const withinWindow = window.filter((t) => now - t < windowMs);
  if (withinWindow.length >= max) {
    return { allowed: false, retryAfter: Math.ceil((withinWindow[0] + windowMs - now) / 1000) };
  }
  withinWindow.push(now);
  ipMap.set(ip, withinWindow);
  return { allowed: true };
}
