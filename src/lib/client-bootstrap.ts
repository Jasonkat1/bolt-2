// Stale-module recovery listeners. Imported for its side effects by
// src/routes/__root.tsx; everything is guarded so it is a no-op during SSR.

const RELOAD_KEY = "afl:stale-module-reload";
const RELOAD_TS_KEY = "afl:stale-module-reload-ts";
const RELOAD_COOLDOWN_MS = 30_000;

export const reloadOnceForStaleModule = () => {
  if (typeof window === "undefined") return;
  const now = Date.now();
  const last = Number(sessionStorage.getItem(RELOAD_TS_KEY) || 0);
  if (sessionStorage.getItem(RELOAD_KEY) === "1" && now - last < RELOAD_COOLDOWN_MS) {
    return;
  }
  sessionStorage.setItem(RELOAD_KEY, "1");
  sessionStorage.setItem(RELOAD_TS_KEY, String(now));
  // Cache-bust to avoid being served the same stale HTML/chunks.
  const url = new URL(window.location.href);
  url.searchParams.set("_r", String(now));
  window.location.replace(url.toString());
};

// TanStack's auto code-split route loader evaluates mod[exportName ?? "default"];
// when a stale tab's chunk resolves to undefined, Safari reports
// "undefined is not an object (evaluating 'e[t??`default`]')" and Chrome
// "Cannot read properties of undefined (reading 'default')".
const STALE_LAZY_EXPORT = /evaluating '[\w$]+\[[\w$]+\s*\?\?\s*[`"']default[`"']\]'|reading 'default'/;

const matchesStaleModuleMessage = (message: string) =>
  message.includes("Importing a module script failed") ||
  message.includes("Failed to fetch dynamically imported module") ||
  message.includes("_result.default") ||
  message.includes("error loading dynamically imported module") ||
  STALE_LAZY_EXPORT.test(message);

export const isModuleScriptFailure = (error: unknown): boolean => {
  if (error instanceof Error) return matchesStaleModuleMessage(error.message);
  if (typeof error === "string") return matchesStaleModuleMessage(error);
  return false;
};

if (typeof window !== "undefined") {
  window.addEventListener("vite:preloadError", (event) => {
    event.preventDefault();
    reloadOnceForStaleModule();
  });

  window.addEventListener("unhandledrejection", (event) => {
    if (!isModuleScriptFailure(event.reason)) return;
    event.preventDefault();
    reloadOnceForStaleModule();
  });

  window.addEventListener("error", (event) => {
    if (!isModuleScriptFailure(event.error) && !matchesStaleModuleMessage(event.message || "")) {
      return;
    }
    event.preventDefault();
    reloadOnceForStaleModule();
  });

  // Clear the stale-module reload guard after a successful mount so future
  // stale chunks (e.g. after another deploy in the same tab) can also recover.
  window.requestAnimationFrame(() => {
    setTimeout(() => {
      sessionStorage.removeItem(RELOAD_KEY);
      sessionStorage.removeItem(RELOAD_TS_KEY);
    }, 2000);
  });
}
