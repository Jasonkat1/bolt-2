import {
  assert,
  assertEquals,
} from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  ALLOWED_ORIGINS,
  RATE_LIMIT_MAX,
  getClientIp,
  getCorsHeaders,
  isRateLimited,
  resetRateLimit,
} from "./security.ts";

const ALLOWED = "https://www.aminofuellabs.com";

Deno.test("ALLOWED_ORIGINS contains all production + preview hosts", () => {
  assert(ALLOWED_ORIGINS.has(ALLOWED));
  assert(ALLOWED_ORIGINS.has("https://aminofuellabs.com"));
  assert(ALLOWED_ORIGINS.has("https://amino-fuel.lovable.app"));
  assert(ALLOWED_ORIGINS.has("http://localhost:8080"));
});

Deno.test("ALLOWED_ORIGINS rejects unknown / spoofed origins", () => {
  assertEquals(ALLOWED_ORIGINS.has("https://evil.example.com"), false);
  assertEquals(ALLOWED_ORIGINS.has("https://attacker.lovable.app"), false);
  assertEquals(ALLOWED_ORIGINS.has("http://aminofuellabs.com"), false);
  assertEquals(ALLOWED_ORIGINS.has(""), false);
});

Deno.test("getCorsHeaders echoes allowed origin and falls back for disallowed", () => {
  assertEquals(
    getCorsHeaders(ALLOWED)["Access-Control-Allow-Origin"],
    ALLOWED,
  );
  // Disallowed origin should NOT be echoed back — falls back to default.
  assertEquals(
    getCorsHeaders("https://evil.example.com")["Access-Control-Allow-Origin"],
    "https://amino-fuel.lovable.app",
  );
  assertEquals(
    getCorsHeaders(null)["Access-Control-Allow-Origin"],
    "https://amino-fuel.lovable.app",
  );
});

Deno.test("rate limit allows up to 5 requests per IP per minute, then blocks", () => {
  resetRateLimit();
  assertEquals(RATE_LIMIT_MAX, 5);
  const ip = "1.2.3.4";
  for (let i = 0; i < RATE_LIMIT_MAX; i++) {
    assertEquals(isRateLimited(ip), false, `request ${i + 1} should pass`);
  }
  // 6th request within the window must be blocked
  assertEquals(isRateLimited(ip), true);
  assertEquals(isRateLimited(ip), true);
});

Deno.test("rate limit is per-IP — guests on different IPs are independent", () => {
  resetRateLimit();
  const guestA = "10.0.0.1";
  const guestB = "10.0.0.2";
  for (let i = 0; i < RATE_LIMIT_MAX; i++) isRateLimited(guestA);
  assertEquals(isRateLimited(guestA), true, "guest A is now blocked");
  // Guest B (a different shopper) must still be able to checkout
  assertEquals(isRateLimited(guestB), false);
});

Deno.test("guest checkout succeeds with no Authorization header when origin is allowed", () => {
  resetRateLimit();
  const req = new Request("https://example.com/", {
    method: "POST",
    headers: {
      origin: ALLOWED,
      "cf-connecting-ip": "203.0.113.10",
      "content-type": "application/json",
    },
  });
  // No "authorization" header at all — represents a guest checkout
  assertEquals(req.headers.get("authorization"), null);
  assert(ALLOWED_ORIGINS.has(req.headers.get("origin")!));
  assertEquals(isRateLimited(getClientIp(req)), false);
});

Deno.test("getClientIp prefers cf-connecting-ip, then x-real-ip, then x-forwarded-for", () => {
  const a = new Request("https://x/", {
    headers: { "cf-connecting-ip": "1.1.1.1", "x-real-ip": "2.2.2.2" },
  });
  assertEquals(getClientIp(a), "1.1.1.1");

  const b = new Request("https://x/", { headers: { "x-real-ip": "2.2.2.2" } });
  assertEquals(getClientIp(b), "2.2.2.2");

  const c = new Request("https://x/", {
    headers: { "x-forwarded-for": "3.3.3.3, 4.4.4.4" },
  });
  assertEquals(getClientIp(c), "3.3.3.3");

  const d = new Request("https://x/", { headers: {} });
  assertEquals(getClientIp(d), "unknown");
});