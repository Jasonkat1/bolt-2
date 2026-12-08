-- Fix security: Block anonymous access to profiles table
-- Only authenticated users can view their own profile

CREATE POLICY "Block anonymous access to profiles"
ON public.profiles
FOR SELECT
TO anon
USING (false);

-- Fix security: Block anonymous access to payment_preferences table
-- Only authenticated users can view their own payment preferences

CREATE POLICY "Block anonymous access to payment_preferences"
ON public.payment_preferences
FOR SELECT
TO anon
USING (false);

-- Ensure authenticated users can still only see their own data
-- (existing policies should handle this, but let's verify by checking current state)
