-- Fix RLS policies to ensure they are PERMISSIVE (not RESTRICTIVE)
-- The current policies are set as RESTRICTIVE which means they deny by default

-- Drop existing RESTRICTIVE policies and recreate as PERMISSIVE for profiles
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;

CREATE POLICY "Users can view their own profile" 
ON public.profiles FOR SELECT 
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" 
ON public.profiles FOR UPDATE 
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" 
ON public.profiles FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Fix shipping_addresses policies
DROP POLICY IF EXISTS "Users can view their own addresses" ON public.shipping_addresses;
DROP POLICY IF EXISTS "Users can insert their own addresses" ON public.shipping_addresses;
DROP POLICY IF EXISTS "Users can update their own addresses" ON public.shipping_addresses;
DROP POLICY IF EXISTS "Users can delete their own addresses" ON public.shipping_addresses;

CREATE POLICY "Users can view their own addresses" 
ON public.shipping_addresses FOR SELECT 
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own addresses" 
ON public.shipping_addresses FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own addresses" 
ON public.shipping_addresses FOR UPDATE 
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own addresses" 
ON public.shipping_addresses FOR DELETE 
TO authenticated
USING (auth.uid() = user_id);

-- Fix orders policies
DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;
DROP POLICY IF EXISTS "Users can insert their own orders" ON public.orders;
DROP POLICY IF EXISTS "Users can update their own orders" ON public.orders;

CREATE POLICY "Users can view their own orders" 
ON public.orders FOR SELECT 
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own orders" 
ON public.orders FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own orders" 
ON public.orders FOR UPDATE 
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Fix order_items policies
DROP POLICY IF EXISTS "Users can view their own order items" ON public.order_items;
DROP POLICY IF EXISTS "Users can insert their own order items" ON public.order_items;
DROP POLICY IF EXISTS "Users can update their own order items" ON public.order_items;
DROP POLICY IF EXISTS "Users can delete their own order items" ON public.order_items;

CREATE POLICY "Users can view their own order items" 
ON public.order_items FOR SELECT 
TO authenticated
USING (EXISTS (
  SELECT 1 FROM orders 
  WHERE orders.id = order_items.order_id 
  AND orders.user_id = auth.uid()
));

CREATE POLICY "Users can insert their own order items" 
ON public.order_items FOR INSERT 
TO authenticated
WITH CHECK (EXISTS (
  SELECT 1 FROM orders 
  WHERE orders.id = order_items.order_id 
  AND orders.user_id = auth.uid()
));

CREATE POLICY "Users can update their own order items" 
ON public.order_items FOR UPDATE 
TO authenticated
USING (EXISTS (
  SELECT 1 FROM orders 
  WHERE orders.id = order_items.order_id 
  AND orders.user_id = auth.uid()
))
WITH CHECK (EXISTS (
  SELECT 1 FROM orders 
  WHERE orders.id = order_items.order_id 
  AND orders.user_id = auth.uid()
));

CREATE POLICY "Users can delete their own order items" 
ON public.order_items FOR DELETE 
TO authenticated
USING (EXISTS (
  SELECT 1 FROM orders 
  WHERE orders.id = order_items.order_id 
  AND orders.user_id = auth.uid()
));

-- Fix payment_preferences - remove duplicates and recreate proper policies
DROP POLICY IF EXISTS "Users can view their own payment preferences" ON public.payment_preferences;
DROP POLICY IF EXISTS "Users can view their own payment prefs" ON public.payment_preferences;
DROP POLICY IF EXISTS "Users can insert their own payment preferences" ON public.payment_preferences;
DROP POLICY IF EXISTS "Users can insert their own payment prefs" ON public.payment_preferences;
DROP POLICY IF EXISTS "Users can update their own payment preferences" ON public.payment_preferences;
DROP POLICY IF EXISTS "Users can update their own payment prefs" ON public.payment_preferences;

CREATE POLICY "Users can view their own payment preferences" 
ON public.payment_preferences FOR SELECT 
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own payment preferences" 
ON public.payment_preferences FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own payment preferences" 
ON public.payment_preferences FOR UPDATE 
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);