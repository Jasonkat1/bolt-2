-- Add loyalty_points column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN loyalty_points integer NOT NULL DEFAULT 0;

-- Add a constraint to ensure points can't be negative
ALTER TABLE public.profiles 
ADD CONSTRAINT loyalty_points_non_negative CHECK (loyalty_points >= 0);