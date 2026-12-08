INSERT INTO public.products (id, name, slug, category, peptide_category, price, purity, rating, description, color, form, storage, research_focus, applications, benefits, in_stock)
VALUES (998, 'Starter Kit – 10ml Reconstitution (Bac) Water Only', 'bac-water-only-10ml', 'Supplies', 'Laboratory Reagent', 25.00, 'USP Grade', 5.0, 'Sterile 10mL bacteriostatic water (BAC water) for peptide reconstitution. Contains 0.9% benzyl alcohol preservative. Syringes not included.', 'cyan', 'Sterile Liquid (10mL)', 'Room temperature; protect from light', ARRAY['Peptide Reconstitution','Research Supplies','Laboratory Use'], ARRAY['Peptide Reconstitution','Research Preparation','Sterile Dilution'], ARRAY['USP-grade sterile and pyrogen-free','Contains 0.9% benzyl alcohol bacteriostatic preservative','Stable at room temperature','10mL volume optimal for peptide research'], true)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  price = EXCLUDED.price,
  description = EXCLUDED.description,
  in_stock = true;