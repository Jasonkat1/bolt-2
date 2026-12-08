-- 1. Blog comment moderation for admins
CREATE POLICY "Admins can moderate blog comments"
ON public.blog_comments
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete blog comments"
ON public.blog_comments
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- 2. Explicitly deny all client-side writes to orders (created only via service-role edge functions)
CREATE POLICY "No client insert access to orders"
ON public.orders
FOR INSERT
TO anon, authenticated
WITH CHECK (false);

CREATE POLICY "No client update access to orders"
ON public.orders
FOR UPDATE
TO anon, authenticated
USING (false)
WITH CHECK (false);

CREATE POLICY "No client delete access to orders"
ON public.orders
FOR DELETE
TO anon, authenticated
USING (false);

-- 3. Cross-validate that an order's shipping address belongs to the same user
CREATE OR REPLACE FUNCTION public.validate_order_shipping_address()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.shipping_address_id IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.shipping_addresses sa
      WHERE sa.id = NEW.shipping_address_id
        AND sa.user_id = NEW.user_id
    ) THEN
      RAISE EXCEPTION 'shipping_address_id must belong to the order owner';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.validate_order_shipping_address() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS validate_order_shipping_address_trg ON public.orders;
CREATE TRIGGER validate_order_shipping_address_trg
BEFORE INSERT OR UPDATE OF shipping_address_id, user_id ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.validate_order_shipping_address();