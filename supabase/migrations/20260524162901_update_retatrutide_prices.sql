-- Adjust Retatrutide pricing across catalog so receipts use authoritative values
UPDATE public.products SET price = 180.00 WHERE id = 12;
UPDATE public.products SET price = 310.00 WHERE id = 13;
UPDATE public.products SET price = 420.00 WHERE id = 39;
