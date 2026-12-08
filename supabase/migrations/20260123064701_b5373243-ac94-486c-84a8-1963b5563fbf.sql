-- Create products table to store product catalog
CREATE TABLE public.products (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,
  peptide_category TEXT,
  price NUMERIC(10,2) NOT NULL,
  purity TEXT NOT NULL DEFAULT '99%',
  rating NUMERIC(2,1) NOT NULL DEFAULT 4.9,
  description TEXT,
  color TEXT DEFAULT 'blue',
  molecular_formula TEXT,
  molecular_weight TEXT,
  sequence TEXT,
  form TEXT DEFAULT 'Lyophilized Powder',
  storage TEXT DEFAULT '-20°C',
  research_focus TEXT[],
  applications TEXT[],
  benefits TEXT[],
  sku TEXT,
  in_stock BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Products are publicly readable (catalog)
CREATE POLICY "Products are publicly readable"
ON public.products
FOR SELECT
USING (true);

-- Only authenticated users with admin role can modify products
-- For now, we'll allow no direct modifications (admin via dashboard only)

-- Create trigger for updated_at
CREATE TRIGGER update_products_updated_at
BEFORE UPDATE ON public.products
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for common queries
CREATE INDEX idx_products_category ON public.products(category);
CREATE INDEX idx_products_slug ON public.products(slug);