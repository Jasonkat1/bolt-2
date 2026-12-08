-- Fix security: Remove public access and restrict to authenticated users only

-- Drop existing overly permissive policies on profiles
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.profiles;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON public.profiles;
DROP POLICY IF EXISTS "Enable update for users based on user_id" ON public.profiles;

-- Create secure RLS policies for profiles (authenticated users only, own data)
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

-- Drop existing overly permissive policies on shipping_addresses
DROP POLICY IF EXISTS "Users can view their own addresses" ON public.shipping_addresses;
DROP POLICY IF EXISTS "Users can insert their own addresses" ON public.shipping_addresses;
DROP POLICY IF EXISTS "Users can update their own addresses" ON public.shipping_addresses;
DROP POLICY IF EXISTS "Users can delete their own addresses" ON public.shipping_addresses;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.shipping_addresses;

-- Create secure RLS policies for shipping_addresses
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

-- Drop existing overly permissive policies on payment_preferences
DROP POLICY IF EXISTS "Users can view their own payment preferences" ON public.payment_preferences;
DROP POLICY IF EXISTS "Users can insert their own payment preferences" ON public.payment_preferences;
DROP POLICY IF EXISTS "Users can update their own payment preferences" ON public.payment_preferences;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.payment_preferences;

-- Create secure RLS policies for payment_preferences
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

-- Drop existing overly permissive policies on orders
DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;
DROP POLICY IF EXISTS "Users can insert their own orders" ON public.orders;
DROP POLICY IF EXISTS "Users can update their own orders" ON public.orders;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.orders;

-- Create secure RLS policies for orders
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

-- Drop existing overly permissive policies on order_items
DROP POLICY IF EXISTS "Users can view their own order items" ON public.order_items;
DROP POLICY IF EXISTS "Users can insert their own order items" ON public.order_items;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.order_items;

-- Create secure RLS policies for order_items (access through orders table)
CREATE POLICY "Users can view their own order items"
ON public.order_items FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.orders
    WHERE orders.id = order_items.order_id
    AND orders.user_id = auth.uid()
  )
);

CREATE POLICY "Users can insert their own order items"
ON public.order_items FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.orders
    WHERE orders.id = order_items.order_id
    AND orders.user_id = auth.uid()
  )
);