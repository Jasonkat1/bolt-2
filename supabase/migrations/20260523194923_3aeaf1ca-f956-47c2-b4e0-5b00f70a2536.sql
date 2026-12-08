INSERT INTO public.products (id, name, slug, category, peptide_category, price, purity, rating, description, color, molecular_formula, molecular_weight, sequence, form, storage, research_focus, applications, benefits, sku, in_stock)
VALUES (
  38,
  'Tirzepatide 30mg',
  'tirzepatide-30mg',
  'Weight Loss',
  'GLP-1/GIP Agonist',
  275.00,
  '99.5%',
  4.9,
  'Tirzepatide 30mg high-dose vial — first-in-class dual GIP/GLP-1 receptor agonist for extended metabolic research protocols.',
  'lime',
  'C₂₂₅H₃₄₈N₄₈O₆₈',
  '4813.45 g/mol',
  '39-amino acid peptide conjugated to C20 fatty diacid via Lys-20 linker',
  'Lyophilized Powder (30mg)',
  '-80°C (long-term); -20°C (short-term); protect from light and moisture',
  ARRAY['Dual GIP/GLP-1 Agonist','Glucose Metabolism','Insulin Sensitivity','Metabolic Research','Incretin Mimetic','Weight Management Research'],
  ARRAY['Weight Management','Type 2 Diabetes Research','Cardiovascular Health','Metabolic Syndrome','Glycemic Control'],
  ARRAY['Dual agonist targeting GIP and GLP-1 receptors simultaneously','High-dose 30mg vial for extended research protocols','FDA-approved for weight management and type 2 diabetes','Demonstrates up to 22.5% weight reduction in clinical trials','Once-weekly dosing for improved research compliance'],
  'AFL-TIRZ-30',
  true
);
SELECT setval('products_id_seq', GREATEST((SELECT MAX(id) FROM public.products), 38));