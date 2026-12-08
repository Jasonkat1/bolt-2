/** Public editorial availability, shared by registries, feeds and article reads. */
export function mentionsUnavailableCompound(value: string): boolean {
  return /semaglutide|semigluetide/i.test(value);
}

export function isRetiredContentPath(path: string): boolean {
  const pathname = path.split(/[?#]/, 1)[0].toLowerCase();
  return mentionsUnavailableCompound(pathname) || [
    "/blog/glp1-peptides-comprehensive-comparison",
    "/blog/incretin-research-peptides-overview",
    "/blog/peptide-supplier-purity-checks-lot-matched-coas-2026",
    "/blog/how-to-calculate-peptide-salt-content",
    "/blog/peptide-supplier-lot-traceability-requirements",
    "/blog/assess-peptide-solubility-lab-protocols",
    "/blog/research-grade-peptides-verified-third-party-coas",
    "/blog/how-to-verify-peptide-purity",
    "/blog/research-peptide-cost-per-mg-explained",
    "/blog/mass-spectrometry-peptide-identity",
    "/blog/coa-tested-peptides-what-verification-means",
    "/blog/retatrutide-vs-tirzepatide-vs-semaglutide-research",
    "/blog/bpc-157-vs-tb-500-research-comparison",
    "/blog/comparing-research-peptides-bpc-157-vs-tb-500",
    "/blog/what-are-research-peptides",
    "/blog/what-is-an-amino-acid",
    "/blog/peptides-vs-proteins",
    "/blog/how-to-read-peptide-research-studies",
    "/blog/what-is-a-peptide-coa",
    "/blog/choosing-research-peptides-for-a-study",
    "/blog/peptide-purity-vs-net-content",
  ].includes(pathname.replace(/\/+$/, ""));
}

/** Remove unsupported compound sentences without substituting scientific claims. */
export function omitUnavailableInformation(text: string): string {
  let result = text;
  if (mentionsUnavailableCompound(result) || /\/(?:blog\/)?(?:glp1-peptides-comprehensive-comparison|incretin-research-peptides-overview)/.test(result)) {
    result = result.split("\n").map((line) => {
      if (/\/(?:blog\/)?(?:glp1-peptides-comprehensive-comparison|incretin-research-peptides-overview)/.test(line)) return "";
      if (!mentionsUnavailableCompound(line)) return line;
      if (/^\s*(?:[#|*-]|\d+\.)/.test(line)) return "";
      return line.split(/(?<=[.!?])\s+(?=[A-Z])/)
        .filter((sentence) => !mentionsUnavailableCompound(sentence)).join(" ");
    }).join("\n");
  }
  // Unlink markdown links to retired articles, keeping the anchor text.
  if (result.includes("](/blog/")) {
    result = result.replace(/\[([^\]]+)\]\((\/blog\/[^)\s]+)\)/g, (match, label: string, href: string) =>
      isRetiredContentPath(href) ? label : match);
  }
  return result;
}

/** Drop linked items, questions, table rows and tags about an unavailable compound. */
export function availableEditorial<T>(value: T): T {
  if (typeof value === "string") return omitUnavailableInformation(value) as T;
  if (Array.isArray(value)) {
    return value.filter((item) => {
      if (typeof item === "string") return !mentionsUnavailableCompound(item) && !isRetiredContentPath(item.startsWith("/") ? item : `/blog/${item}`);
      if (Array.isArray(item)) return !mentionsUnavailableCompound(JSON.stringify(item));
      if (item && typeof item === "object") {
        const record = item as Record<string, unknown>;
        if ("feature" in record && mentionsUnavailableCompound(JSON.stringify(record))) return false;
        return !["slug", "q", "name", "label", "href", "to", "title", "heading"].some(
          (key) => typeof record[key] === "string" && (mentionsUnavailableCompound(record[key]) || ((key === "href" || key === "to") && isRetiredContentPath(record[key]))),
        );
      }
      return true;
    }).map((item) => availableEditorial(item)) as T;
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) =>
      [key, availableEditorial(item)],
    )) as T;
  }
  return value;
}