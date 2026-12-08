// Lightweight replacement for react-helmet-async.
//
// Every route now defines its own server-rendered head() metadata (title,
// description, canonical, robots, Open Graph, Twitter). Legacy Helmet
// components used to emit a second copy of those same tags, so pages shipped
// duplicate — and sometimes conflicting — canonical/description/og tags.
//
// The remaining Helmet usages only carry JSON-LD <script> children, which
// were always client-rendered anyway (react-helmet-async's SSR extraction was
// never wired into TanStack head). This shim renders nothing during React
// render and appends the scripts to document.head on mount, removing them on
// unmount — while still dropping <title>, <meta> and <link> children so route
// head() stays the single source of metadata.
import { Children, isValidElement, useEffect, type ReactElement, type ReactNode } from "react";

export const HelmetProvider = ({ children }: { children?: ReactNode }) => <>{children}</>;

const DROPPED = new Set(["title", "meta", "link"]);

const collectScripts = (children: ReactNode, out: ReactElement[]) => {
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    if ((child.type as unknown) === Symbol.for("react.fragment")) {
      collectScripts((child.props as { children?: ReactNode }).children, out);
      return;
    }
    if (typeof child.type === "string" && DROPPED.has(child.type)) return;
    if (child.type === "script") out.push(child);
  });
};

const MANAGED_ATTR = "data-helmet-compat";

export const Helmet = ({ children }: { children?: ReactNode; [key: string]: unknown }) => {
  const scripts: ReactElement[] = [];
  collectScripts(children, scripts);

  useEffect(() => {
    const nodes: HTMLScriptElement[] = [];
    for (const child of scripts) {
      const props = child.props as Record<string, unknown>;
      const el = document.createElement("script");
      const type = typeof props.type === "string" ? props.type : null;
      if (type) el.type = type;
      el.setAttribute(MANAGED_ATTR, "1");
      const json = props.children;
      if (typeof json === "string") el.textContent = json;
      else if (json != null) el.textContent = JSON.stringify(json);
      document.head.appendChild(el);
      nodes.push(el);
    }
    return () => {
      for (const el of nodes) el.parentNode?.removeChild(el);
    };
  }, []);

  return null;
};
