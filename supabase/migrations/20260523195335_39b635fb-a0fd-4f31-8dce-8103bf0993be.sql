INSERT INTO public.products (id, name, slug, category, peptide_category, price, purity, rating, description, color, form, storage, research_focus, applications, benefits, sku, in_stock)
VALUES (
  39,
  'Retatrutide 50mg',
  'retatrutide-50mg',
  'Weight Loss',
  'Triple Agonist',
  430.00,
  '99%',
  4.9,
  'Retatrutide 50mg high-dose vial — triple GLP-1/GIP/glucagon receptor agonist for extended metabolic research protocols.',
  'lime',
  'Lyophilized Powder (50mg)',
  '-20°C; protect from light and moisture',
  ARRAY['Triple Agonist','Weight Management','Glucose Metabolism','Metabolic Research'],
  ARRAY['Weight Management','Metabolic Syndrome','Glycemic Control'],
  ARRAY['Triple agonist targeting GLP-1, GIP, and glucagon receptors','High-dose 50mg vial for extended research protocols','Demonstrates significant weight reduction in clinical trials'],
  'AFL-RETA-50',
  true
);
SELECT setval('products_id_seq', GREATEST((SELECT MAX(id) FROM public.products), 39));