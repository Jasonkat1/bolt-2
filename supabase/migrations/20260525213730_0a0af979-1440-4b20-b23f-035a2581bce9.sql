INSERT INTO public.products (id, name, slug, category, peptide_category, price, purity, rating, description, color, molecular_formula, molecular_weight, sequence, form, storage, research_focus, applications, benefits, sku, in_stock)
VALUES (
  40,
  'Kisspeptin 10mg',
  'kisspeptin-10mg',
  'Hormonal',
  'Neuropeptide / HPG Regulator',
  60.00,
  '99.4%',
  4.8,
  'Kisspeptin-10 (Metastin 45-54) is a 10-amino-acid neuropeptide and the master upstream regulator of the HPG axis. Binds KISS1R/GPR54 on GnRH neurons to trigger pulsatile GnRH release, driving endogenous LH, FSH and downstream testosterone/estradiol.',
  'magenta',
  'C₆₃H₈₃N₁₇O₁₄',
  '1302.5 g/mol',
  'Tyr-Asn-Trp-Asn-Ser-Phe-Gly-Leu-Arg-Phe-NH₂',
  'Lyophilized Powder (10mg)',
  '-20°C (long-term); 2-8°C (short-term); protect from light',
  ARRAY['HPG Axis Regulation','GnRH Stimulation','Fertility Research','Reproductive Endocrinology'],
  ARRAY['Fertility Research','Hormone Optimization','HPG Axis Studies','Reproductive Endocrinology'],
  ARRAY['Master upstream regulator of the HPG axis','Stimulates pulsatile GnRH release','Elevates endogenous LH/FSH and testosterone/estradiol','Non-suppressive alternative to exogenous hormones'],
  'AFL-KISS-10',
  true
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  slug = EXCLUDED.slug,
  category = EXCLUDED.category,
  peptide_category = EXCLUDED.peptide_category,
  purity = EXCLUDED.purity,
  rating = EXCLUDED.rating,
  description = EXCLUDED.description,
  in_stock = EXCLUDED.in_stock,
  updated_at = now();