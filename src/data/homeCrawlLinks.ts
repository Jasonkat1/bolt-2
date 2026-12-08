/**
 * Static, dependency-free link list rendered in the homepage's server HTML.
 *
 * The homepage defers its product grid and footer until they near the
 * viewport, which means crawlers received a page with no internal links and
 * never discovered the canonical /buy/:slug product pages. This list is plain
 * data (no imports, no runtime work) so the links ship in the first HTML
 * response without affecting homepage load speed.
 */
export const HOME_PRODUCT_LINKS: ReadonlyArray<{ href: string; label: string }> = [
  { href: "/peptides/retatrutide", label: "Retatrutide" },
  { href: "/peptides/tirzepatide", label: "Tirzepatide" },
  { href: "/peptides/hgh", label: "HGH" },
  { href: "/peptides/bpc-157", label: "BPC-157" },
  { href: "/peptides/tb-500", label: "TB-500" },
  { href: "/peptides/ghk-cu", label: "GHK-Cu" },
  { href: "/peptides/cjc-1295-ipamorelin", label: "CJC-1295 / Ipamorelin" },
  { href: "/peptides/tesamorelin", label: "Tesamorelin" },
  { href: "/peptides/ara-290", label: "ARA-290" },
  { href: "/peptides/dsip", label: "DSIP" },
  { href: "/peptides/aod-9604", label: "AOD-9604" },
  { href: "/peptides/aicar", label: "AICAR" },
  { href: "/peptides/mots-c", label: "MOTS-C" },
  { href: "/peptides/5-amino-1mq", label: "5-Amino-1MQ" },
  { href: "/peptides/slu-pp-322", label: "SLU-PP-332" },
  { href: "/peptides/selank", label: "Selank" },
  { href: "/peptides/semax", label: "Semax" },
  { href: "/peptides/epithalon", label: "Epithalon" },
  { href: "/peptides/nad-plus", label: "NAD+" },
  { href: "/peptides/kpv", label: "KPV" },
  { href: "/peptides/vip", label: "VIP" },
  { href: "/peptides/thymalin", label: "Thymalin" },
  { href: "/peptides/thymosin-alpha-1", label: "Thymosin Alpha-1" },
  { href: "/peptides/ll-37", label: "LL-37" },
  { href: "/peptides/ss-31", label: "SS-31" },
  { href: "/peptides/melanotan-1", label: "Melanotan-1" },
  { href: "/peptides/melanotan-2", label: "Melanotan-2" },
  { href: "/peptides/hmg", label: "HMG" },
  { href: "/peptides/hcg", label: "HCG" },
  { href: "/peptides/pt-141", label: "PT-141" },
  { href: "/peptides/kisspeptin", label: "Kisspeptin" },
  { href: "/peptides/testagen", label: "Testagen" },
  { href: "/peptides/dihexa", label: "Dihexa" },
  { href: "/peptides/pnc-27", label: "PNC-27" },
  { href: "/peptides/vilon", label: "Vilon" },
  { href: "/peptides/fox04-dri", label: "FOXO4-DRI" },
];

export const HOME_RESOURCE_LINKS: ReadonlyArray<{ href: string; label: string }> = [
  { href: "/research-peptides-for-sale", label: "Research peptides for sale" },
  { href: "/coa", label: "Certificates of Analysis" },
  { href: "/lab-reports", label: "Lab reports" },
  { href: "/quality-testing", label: "Quality & testing" },
  { href: "/learn", label: "Research library" },
  { href: "/blog", label: "Research blog" },
  { href: "/reconstitution-guide", label: "Reconstitution guide" },
  { href: "/faq", label: "FAQ" },
];
