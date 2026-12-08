-- Force RLS for all sensitive tables (applies even to table owners)
ALTER TABLE public.profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE public.orders FORCE ROW LEVEL SECURITY;
ALTER TABLE public.order_items FORCE ROW LEVEL SECURITY;
ALTER TABLE public.payment_preferences FORCE ROW LEVEL SECURITY;
ALTER TABLE public.shipping_addresses FORCE ROW LEVEL SECURITY;

-- Revoke all public/anon access to sensitive tables
REVOKE ALL ON public.profiles FROM anon, public;
REVOKE ALL ON public.orders FROM anon, public;
REVOKE ALL ON public.order_items FROM anon, public;
REVOKE ALL ON public.payment_preferences FROM anon, public;
REVOKE ALL ON public.shipping_addresses FROM anon, public;

-- Grant access only to authenticated users (RLS policies will further restrict)
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.orders TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.order_items TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.payment_preferences TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.shipping_addresses TO authenticated;