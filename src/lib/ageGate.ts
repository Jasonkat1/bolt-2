/**
 * Age-gate state helpers.
 *
 * The 21+ confirmation must never stand between a crawler (or a returning
 * visitor) and the real page content:
 *  - the answer is stored in a first-party cookie (1 year) so it survives
 *    across tabs, subdomain hops and SSR requests,
 *  - known crawlers are never shown the overlay,
 *  - page content keeps loading/rendering underneath the overlay.
 */

const COOKIE_NAME = "age_verified";
const LEGACY_KEY = "age-verified";
const ONE_YEAR = 60 * 60 * 24 * 365;

const BOT_RE =
  /bot|crawl|spider|slurp|bingpreview|googlebot|google-inspectiontool|adsbot|mediapartners|duckduck|baidu|yandex|sogou|exabot|facebookexternalhit|facebot|twitterbot|linkedinbot|embedly|quora link preview|showyoubot|outbrain|pinterest|whatsapp|telegrambot|discordbot|applebot|petalbot|semrush|ahrefs|mj12|dotbot|screaming frog|lighthouse|chrome-lighthouse|gptbot|oai-searchbot|chatgpt-user|perplexitybot|claudebot|anthropic-ai|ccbot|bytespider|amazonbot/i;

export function isCrawler(): boolean {
  if (typeof navigator === "undefined") return false;
  return BOT_RE.test(navigator.userAgent || "");
}

// Lab tools (Lighthouse/PageSpeed/GTmetrix) are not indexing crawlers. They must
// measure exactly what a real visitor gets, so they should NOT trigger the
// "render every below-the-fold section immediately" path used for indexing bots.
const AUDIT_RE = /lighthouse|chrome-lighthouse|pagespeed|gtmetrix|pingdom|webpagetest/i;

export function isSearchCrawler(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return BOT_RE.test(ua) && !AUDIT_RE.test(ua);
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${name}=([^;]*)`)
  );
  return match ? decodeURIComponent(match[1]) : null;
}

export function isAgeVerified(): boolean {
  if (typeof window === "undefined") return false;
  if (readCookie(COOKIE_NAME) === "true") return true;
  try {
    return (
      localStorage.getItem(LEGACY_KEY) === "true" ||
      sessionStorage.getItem(LEGACY_KEY) === "true"
    );
  } catch {
    return false;
  }
}

export function setAgeVerified(remember: boolean) {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = remember
    ? `${COOKIE_NAME}=true; Max-Age=${ONE_YEAR}; Path=/; SameSite=Lax${secure}`
    : `${COOKIE_NAME}=true; Path=/; SameSite=Lax${secure}`;
  try {
    if (remember) localStorage.setItem(LEGACY_KEY, "true");
    else sessionStorage.setItem(LEGACY_KEY, "true");
  } catch {
    /* storage unavailable — cookie is enough */
  }
}
