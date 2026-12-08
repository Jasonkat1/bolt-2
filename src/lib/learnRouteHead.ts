/**
 * SSR head() builders for the Research Library.
 *
 * Every /learn URL gets its unique title, description, canonical, OG tags and
 * structured data in the initial server HTML — nothing is patched in later by
 * a client effect.
 */
import { pageHead, BASE_URL } from "@/lib/staticRouteHead";
import { RESEARCH_LIBRARY, type ResearchLibraryEntry } from "@/data/researchLibrary";

const LIBRARY_TITLE = "Peptide Research Library | Amino Fuel Labs";
const LIBRARY_DESCRIPTION =
  "Explore Amino Fuel Labs research references covering peptide identity, analytical documentation, molecular information and laboratory research context.";

function jsonLd(data: unknown) {
  return { type: "application/ld+json", children: JSON.stringify(data) };
}

export function buildLibraryIndexHead() {
  const head = pageHead({
    title: LIBRARY_TITLE,
    description: LIBRARY_DESCRIPTION,
    canonical: "/learn",
  });
  return {
    ...head,
    scripts: [
      jsonLd({
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Peptide and Research Compound Reference Library",
        description: LIBRARY_DESCRIPTION,
        url: `${BASE_URL}/learn`,
        isPartOf: { "@type": "WebSite", name: "Amino Fuel Labs", url: BASE_URL },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: RESEARCH_LIBRARY.length,
          itemListElement: RESEARCH_LIBRARY.map((entry, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: entry.title,
            url: `${BASE_URL}/learn/${entry.slug}`,
          })),
        },
      }),
    ],
  };
}

function entryDescription(entry: ResearchLibraryEntry) {
  const text = entry.summary.replace(/\s+/g, " ").trim();
  if (text.length <= 158) return text;
  const cut = text.slice(0, 158);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

export function buildLibraryEntryHead(entry: ResearchLibraryEntry) {
  const url = `${BASE_URL}/learn/${entry.slug}`;
  const title =
    entry.contentType === "compound"
      ? `${entry.h1 ?? entry.title} Research Reference | Amino Fuel Labs`
      : `${entry.title} | Amino Fuel Labs`;
  const description = entryDescription(entry);

  const head = pageHead({
    title,
    description,
    canonical: `/learn/${entry.slug}`,
    type: "article",
  });

  const scripts = [
    jsonLd({
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: entry.h1 ?? entry.title,
      description,
      url,
      inLanguage: "en-US",
      datePublished: entry.publishedAt,
      dateModified: entry.updatedAt,
      author: { "@type": "Organization", name: "Amino Fuel Labs", url: BASE_URL },
      publisher: {
        "@type": "Organization",
        name: "Amino Fuel Labs",
        logo: { "@type": "ImageObject", url: `${BASE_URL}/logo-google.png` },
      },
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
    }),
    jsonLd({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
        { "@type": "ListItem", position: 2, name: "Research Library", item: `${BASE_URL}/learn` },
        { "@type": "ListItem", position: 3, name: entry.category, item: `${BASE_URL}/learn` },
        { "@type": "ListItem", position: 4, name: entry.h1 ?? entry.title, item: url },
      ],
    }),
  ];

  if (entry.faqs.length > 0) {
    scripts.push(
      jsonLd({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: entry.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      })
    );
  }

  return { ...head, scripts };
}

export function buildLibraryNotFoundHead() {
  return {
    meta: [
      { title: "Reference Not Found | Amino Fuel Labs" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  };
}
