const RELOAD_FLAG = "chunk-reloaded";

// After a deploy, a tab left open still holds the old bundle and asks for a
// hashed chunk that no longer exists. The dynamic import then rejects or
// resolves to undefined, TanStack Router evaluates mod[exportName ?? "default"]
// and the page goes blank. Reload once to pick up the new build.
function recover(error: unknown): never | Promise<never> {
  if (typeof window !== "undefined" && !sessionStorage.getItem(RELOAD_FLAG)) {
    sessionStorage.setItem(RELOAD_FLAG, "1");
    window.location.reload();
    return new Promise<never>(() => {});
  }
  throw error;
}

if (typeof window !== "undefined") {
  window.addEventListener("load", () => sessionStorage.removeItem(RELOAD_FLAG));
}

/** Wrap a route's dynamic import so a stale chunk reloads instead of blanking. */
export function safeImport<M>(load: () => Promise<M>): Promise<M> {
  return load()
    .then((mod) => {
      if (!mod || typeof mod !== "object") {
        throw new Error("Route chunk resolved without a module");
      }
      return mod;
    })
    .catch(recover);
}
