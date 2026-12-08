// Minimal product data for initial page load - reduces network payload significantly
// Full product details are loaded on-demand when viewing product details

export interface ProductMinimal {
  id: number;
  name: string;
  /** Visible display name override (e.g. stylized capitalization). SEO/schema still uses `name`. */
  displayName?: string;
  category: string;
  price: string;
  originalPrice?: string;
  purity: string;
  rating: number;
  color: string;
  peptideCategory?: string;
  inStock?: boolean;
}

// Extracted minimal data (~2KB vs ~50KB for full products.ts)
export const productsMinimal: ProductMinimal[] = [
  { id: 998, name: "BA Water 10mL", category: "Supplies", price: "$25.00", purity: "USP Grade", rating: 5.0, color: "cyan", peptideCategory: "Laboratory Reagent" },
  { id: 999, name: "Reconstitution BA Water & syringes", category: "Supplies", price: "$37.99", purity: "USP Grade", rating: 5.0, color: "cyan", peptideCategory: "Laboratory Reagent" },
  { id: 12, name: "Retatrutide", category: "Weight Loss", price: "$105.00", purity: "99.5%", rating: 4.9, color: "lime", peptideCategory: "Triple Agonist" },
  { id: 13, name: "Retatrutide 30mg", category: "Weight Loss", price: "$290.00", purity: "99.5%", rating: 4.9, color: "lime", peptideCategory: "Triple Agonist" },
  { id: 15, name: "Tirzepatide", displayName: "Tirzepatide", category: "Weight Loss", price: "$100.00", purity: "99.5%", rating: 5.0, color: "cyan", peptideCategory: "Dual GIP/GLP-1 Receptor Agonist" },
  { id: 2, name: "TB-500 10mg", category: "Healing", price: "$65.00", purity: "99.3%", rating: 4.8, color: "lime", peptideCategory: "Thymosin Peptide" },
  { id: 10, name: "GHK-Cu 100mg", category: "Regenerative", price: "$55.00", purity: "99.6%", rating: 4.9, color: "magenta", peptideCategory: "Copper Peptide" },
  { id: 1, name: "BPC-157 10mg", category: "Recovery", price: "$60.00", purity: "99.1%", rating: 4.9, color: "cyan", peptideCategory: "Gastric Peptide" },
  { id: 7, name: "AOD-9604 10mg", category: "Body Comp", price: "$75.00", purity: "99.3%", rating: 4.6, color: "cyan", peptideCategory: "Growth Hormone Fragment" },
  { id: 9, name: "AICAR 50mg", category: "Performance", price: "$60.00", purity: "99.4%", rating: 4.7, color: "lime", peptideCategory: "AMP-Activated Protein Kinase Activator" },
  { id: 14, name: "5-Amino-1MQ", category: "Body Comp", price: "$60.00", purity: "99.3%", rating: 4.6, color: "magenta", peptideCategory: "NNMT Inhibitor" },
  { id: 46, name: "5-Amino-1MQ 50mg", category: "Body Comp", price: "$85.00", purity: "99.3%", rating: 4.8, color: "magenta", peptideCategory: "NNMT Inhibitor" },
  { id: 34, name: "SLU-PP-332 10mg", category: "Metabolic", price: "$70.00", purity: "99.3%", rating: 4.8, color: "cyan", peptideCategory: "Small-Molecule ERR Pan-Agonist" },
  { id: 11, name: "MOTS-C", category: "Metabolic", price: "$60.00", purity: "99.4%", rating: 4.8, color: "cyan", peptideCategory: "Mitochondrial Peptide" },
  { id: 37, name: "MOTS-C 40mg", category: "Metabolic", price: "$140.00", purity: "99.4%", rating: 4.8, color: "cyan", peptideCategory: "Mitochondrial Peptide" },
  { id: 17, name: "CJC-1295/Ipamorelin Blend", category: "Natural HGH", price: "$85.00", purity: "99.4%", rating: 4.9, color: "lime", peptideCategory: "GHRH/GHRP Blend" },
  { id: 18, name: "Selank 10mg", category: "Cognitive", price: "$60.00", purity: "99.4%", rating: 4.7, color: "magenta", peptideCategory: "Nootropic Peptide" },
  { id: 19, name: "Semax 10mg", category: "Cognitive", price: "$60.00", purity: "99.5%", rating: 4.8, color: "cyan", peptideCategory: "Nootropic Peptide" },
  { id: 22, name: "Epithalon", category: "Longevity", price: "$50.00", purity: "99.5%", rating: 4.9, color: "lime", peptideCategory: "Telomerase Activator" },
  { id: 44, name: "Epithalon 50mg", category: "Longevity", price: "$140.00", purity: "99.5%", rating: 4.9, color: "lime", peptideCategory: "Telomerase Activator" },
  { id: 21, name: "KPV 10mg", category: "Anti-Inflammatory", price: "$60.00", purity: "99.5%", rating: 4.7, color: "magenta", peptideCategory: "Alpha-MSH Fragment" },
  { id: 20, name: "NAD+ 500mg", category: "Longevity", price: "$115.00", purity: "99.5%", rating: 4.9, color: "cyan", peptideCategory: "Coenzyme" },
  { id: 23, name: "VIP 10mg", category: "Neuroprotection", price: "$70.00", purity: "99.4%", rating: 4.6, color: "lime", peptideCategory: "Vasoactive Intestinal Peptide" },
  { id: 24, name: "Thymalin 10mg", category: "Immune", price: "$60.00", purity: "99.2%", rating: 4.7, color: "magenta", peptideCategory: "Thymic Peptide" },
  { id: 25, name: "Thymosin Alpha-1 10mg", category: "Immune", price: "$80.00", purity: "99.4%", rating: 4.8, color: "cyan", peptideCategory: "Thymic Peptide" },
  { id: 26, name: "LL-37 10mg", category: "Immune", price: "$60.00", purity: "99.2%", rating: 4.8, color: "lime", peptideCategory: "Antimicrobial Peptide" },
  { id: 27, name: "SS-31 (Elamipretide) 10mg", category: "Mitochondrial", price: "$65.00", purity: "99.5%", rating: 4.8, color: "magenta", peptideCategory: "Mitochondrial Peptide" },
  { id: 28, name: "Melanotan I 10mg", category: "Tanning", price: "$55.00", purity: "99.3%", rating: 4.6, color: "cyan", peptideCategory: "Melanocortin Peptide" },
  { id: 29, name: "Melanotan II 10mg", category: "Tanning", price: "$55.00", purity: "99.4%", rating: 4.7, color: "lime", peptideCategory: "Melanocortin Peptide" },
  { id: 31, name: "ARA-290 10mg", category: "Neuroprotection", price: "$70.00", purity: "99.2%", rating: 4.7, color: "cyan", peptideCategory: "Erythropoietin Derivative" },
  { id: 32, name: "Tesamorelin 10mg", category: "Growth", price: "$90.00", purity: "99.4%", rating: 4.8, color: "lime", peptideCategory: "GHRH Analog" },
  { id: 36, name: "HMG 75IU", category: "Hormonal", price: "$60.00", purity: "99.1%", rating: 4.6, color: "magenta", peptideCategory: "Gonadotropin" },
  { id: 35, name: "HCG 10,000 IU", category: "Hormonal", price: "$130.00", purity: "99.3%", rating: 4.9, color: "lime", peptideCategory: "Gonadotropin" },
  { id: 100, name: "DSIP 15mg", category: "Sleep", price: "$60.00", purity: "99.1%", rating: 4.7, color: "magenta", peptideCategory: "Neuropeptide" },
  { id: 4, name: "PT-141 10mg", category: "Sexual Enhancement", price: "$60.00", purity: "99.2%", rating: 4.7, color: "magenta", peptideCategory: "Melanocortin Peptide" },
  { id: 40, name: "Kisspeptin 10mg", category: "Hormonal", price: "$60.00", originalPrice: "$90.00", purity: "99.4%", rating: 4.8, color: "magenta", peptideCategory: "Neuropeptide / HPG Regulator" },
  { id: 41, name: "Testagen 20mg", category: "Hormonal", price: "$75.00", purity: "99.3%", rating: 4.8, color: "lime", peptideCategory: "Peptide Bioregulator" },
  { id: 42, name: "Dihexa 10mg", category: "Cognitive", price: "$85.00", purity: "99.2%", rating: 4.8, color: "magenta", peptideCategory: "Nootropic Peptide" },
  { id: 43, name: "PNC-27 10mg", category: "Oncology Research", price: "$130.00", purity: "99.4%", rating: 4.9, color: "cyan", peptideCategory: "Anti-Cancer Peptide" },
  { id: 45, name: "Vilon 20mg", category: "Longevity", price: "$60.00", purity: "99.3%", rating: 4.8, color: "magenta", peptideCategory: "Khavinson Dipeptide Bioregulator" },
  { id: 47, name: "FOXO4-DRI 10mg", category: "Longevity", price: "$190.00", purity: "99.2%", rating: 4.8, color: "cyan", peptideCategory: "Senolytic Research Peptide", inStock: true },
  { id: 33, name: "HGH", category: "Growth Hormone", price: "$800.00", purity: "99.5%", rating: 4.9, color: "cyan", peptideCategory: "Growth Hormone", inStock: true },
];
