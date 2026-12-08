INSERT INTO public.products (
  id, name, slug, category, peptide_category, price, purity, rating, description,
  color, molecular_formula, molecular_weight, sequence, form, storage,
  research_focus, applications, benefits, sku, in_stock,
  landing_page_slug, seo_title, seo_description, short_description,
  coa_url, is_indexable, landing_page_enabled
) VALUES (
  47, 'FOX04-DRI 10mg', 'fox04-dri-10mg', 'Longevity', 'Senolytic Research Peptide', 200.00, '99.2%', 4.8,
  'FOXO4-DRI is a synthetic D-retro-inverso peptide modelled on the FOXO4 protein''s p53-interacting domain, studied as a senolytic research probe in cultured systems and preclinical aging models.',
  'cyan', 'C232H379N73O70S', '5265.0 g/mol (approx.)', 'D-retro-inverso FOXO4 p53-interacting domain peptide (all-D amino acids)',
  'Lyophilized Powder (10mg)', '-20°C (long-term); refrigerate after reconstitution; protect from light',
  ARRAY['Cellular Senescence','FOXO4-p53 Interaction','Healthy Aging','Tissue Regeneration Models','Proteostasis'],
  ARRAY['Senescence Research','Longevity Research','Cell Biology','Tissue Regeneration Models','Proteostasis Studies'],
  ARRAY['D-retro-inverso design studied for improved proteolytic stability','Referenced senolytic research probe in cellular senescence literature','Third-party HPLC and mass-spectrometry release testing on every lot','Batch-matched Certificate of Analysis shipped with each vial'],
  'AFL-47', true,
  'fox04-dri', 'Buy FOX04-DRI 10mg | 99.2% Purity + COA | Amino Fuel Labs',
  'FOX04-DRI 10mg research peptide, third-party lab tested with COA available (99%+ purity). Senescence and FOXO4-p53 research. Fast USA shipping.',
  'Senolytic research peptide supplied as a 10mg lyophilized vial with batch-matched COA.',
  '/coa/47', true, true
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  in_stock = EXCLUDED.in_stock,
  updated_at = now();