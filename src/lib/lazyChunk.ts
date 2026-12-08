import { lazy, type ComponentType } from "react";

const RELOAD_FLAG = "chunk-reloaded";

// After a deploy, a page kept open in a tab may request a hashed chunk that no
// longer exists. The dynamic import then resolves to undefined and React throws
// "`default` in t" with a blank screen. Reload once to pick up the new build.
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

export function lazyChunk<M, T extends ComponentType<any> = M extends { default: infer D extends ComponentType<any> } ? D : never>(
  load: () => Promise<M>,
  pick?: (mod: M) => T,
) {
  return lazy<T>(() =>
    load()
      .then((mod) => {
        const component = pick ? pick(mod) : (mod as any)?.default;
        if (!component) throw new Error("Lazy chunk resolved without a component");
        return { default: component as T };
      })
      .catch(recover),
  );
}

