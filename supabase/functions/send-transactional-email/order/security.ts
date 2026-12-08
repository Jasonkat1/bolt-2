// Origin allowlist + per-IP rate limiter for send-order-email.
// Extracted into its own module so unit tests can import without
// triggering the Deno.serve side-effect in index.ts.

export const ALLOWED_ORIGINS = new Set<string>([
  "https://amino-fuel.lovable.app",
  "https://www.aminofuellabs.com",
  "https://aminofuellabs.com",
  "https://id-preview--4e1c14eb-191a-4bf2-b4c0-ca479edaadc3.lovable.app",
  "https://4e1c14eb-191a-4bf2-b4c0-ca479edaadc3.lovableproject.com",
  "http://localhost:5173",
  "http://localhost:8080",
]);

export const DEFAULT_ORIGIN = "https://amino-fuel.lovable.app";

export function getCorsHeaders(origin: string | null) {
  const allowedOrigin =
    origin && ALLOWED_ORIGINS.has(origin) ? origin : DEFAULT_ORIGIN;
  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type",
  };
}

export const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute
export const RATE_LIMIT_MAX = 5; // max 5 order emails per IP per minute

const ipHits = new Map<string, number[]>();

export function resetRateLimit(): void {
  ipHits.clear();
}

export function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const arr = (ipHits.get(ip) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS
  );
  if (arr.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, arr);
    return true;
  }
  arr.push(now);
  ipHits.set(ip, arr);
  return false;
}

export function getClientIp(req: Request): string {
  return (
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-real-ip") ||
    (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() ||
    "unknown"
  );
}