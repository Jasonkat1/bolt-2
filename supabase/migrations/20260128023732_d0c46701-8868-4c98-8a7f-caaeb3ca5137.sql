-- Fix profiles table RLS policies
-- Drop existing policies and recreate as PERMISSIVE with explicit user restrictions
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;

-- Create PERMISSIVE policies that only allow authenticated users to access their own data
CREATE POLICY "Users can view their own profile" 
ON public.profiles 
FOR SELECT 
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" 
ON public.profiles 
FOR UPDATE 
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" 
ON public.profiles 
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Fix shipping_addresses table RLS policies
DROP POLICY IF EXISTS "Users can view their own addresses" ON public.shipping_addresses;
DROP POLICY IF EXISTS "Users can insert their own addresses" ON public.shipping_addresses;
DROP POLICY IF EXISTS "Users can update their own addresses" ON public.shipping_addresses;
DROP POLICY IF EXISTS "Users can delete their own addresses" ON public.shipping_addresses;

-- Create PERMISSIVE policies that only allow authenticated users to access their own data
CREATE POLICY "Users can view their own addresses" 
ON public.shipping_addresses 
FOR SELECT 
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own addresses" 
ON public.shipping_addresses 
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own addresses" 
ON public.shipping_addresses 
FOR UPDATE 
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own addresses" 
ON public.shipping_addresses 
FOR DELETE 
TO authenticated
USING (auth.uid() = user_id);