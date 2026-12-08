INSERT INTO public.products (
  id, name, slug, category, peptide_category, price, purity, rating, description,
  color, molecular_formula, molecular_weight, sequence, form, storage,
  research_focus, applications, benefits, in_stock,
  landing_page_slug, landing_page_enabled, is_indexable, canonical_url, coa_url, seo_description
) VALUES (
  33,
  'HGH 176-191 Amino',
  'hgh-176-191-amino',
  'Growth Hormone',
  'Growth Hormone',
  600.00,
  '99.5%',
  4.9,
  'HGH 176-191 Amino (somatropin) research kit of seven 30iu lyophilized vials for in-vitro laboratory study.',
  'sky',
  'C₉₉₀H₁₅₂₈N₂₆₂O₃₀₀S₇',
  '22,124 g/mol',
  '191 amino acids (191aa somatropin)',
  'Lyophilized Powder (210IU kit — 7 × 30iu vials)',
  '2–8°C refrigerated; 14–21 days once reconstituted',
  ARRAY['IGF-1 Axis','JAK2/STAT5 Signaling','Body Composition','Recovery Research','Sleep Architecture'],
  ARRAY['Body Composition','IGF-1 Signaling','Connective Tissue Research','Sleep Research','Longevity Studies'],
  ARRAY['99.5% HPLC purity with mass-spectrometry identity confirmation','Lot-matched third-party Certificate of Analysis','210IU per kit — seven 30iu lyophilized vials'],
  true,
  'hgh',
  true,
  true,
  'https://www.aminofuellabs.com/buy/hgh',
  '/coa/33',
  'HGH 176-191 Amino peptides for sale: buy 191aa somatropin online, 210IU kit (7 × 30iu vials). 99.5% HPLC purity, lot-matched COA, same-day US shipping.'
)
ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, name = EXCLUDED.name, in_stock = true;