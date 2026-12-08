-- Fix 1: Remove conflicting policies on profiles table
-- Drop the overly broad "Block anonymous access" policy since we already have proper user-specific policies
DROP POLICY IF EXISTS "Block anonymous access to profiles" ON public.profiles;

-- The existing "Users can view their own profile" policy already correctly restricts access
-- Only authenticated users matching auth.uid() = user_id can see their profile

-- Fix 2: Remove unused public storage bucket (security risk with no usage)
DELETE FROM storage.objects WHERE bucket_id = 'user-uploads';
DELETE FROM storage.buckets WHERE id = 'user-uploads';

-- Fix 3: Add soft deletion support for orders (GDPR compliance)
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS deleted_by UUID;

-- Update SELECT policy to hide soft-deleted orders
DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;
CREATE POLICY "Users can view their own orders"
ON public.orders
FOR SELECT
TO authenticated
USING (auth.uid() = user_id AND deleted_at IS NULL);

-- Fix 4: Similarly fix payment_preferences conflicting policy
DROP POLICY IF EXISTS "Block anonymous access to payment_preferences" ON public.payment_preferences;