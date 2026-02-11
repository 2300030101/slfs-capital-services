-- Migration: Strengthening Branch Connections
-- This script links the 'profiles' and 'leads' tables to the 'branches' master table.

-- 1. Ensure all currently used branches exist in the master 'branches' table
-- This prevents the foreign key creation from failing if there are orphan strings.
INSERT INTO public.branches (name, origin)
SELECT DISTINCT branch_id, 'system' FROM public.profiles
WHERE branch_id IS NOT NULL
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.branches (name, origin)
SELECT DISTINCT branch, 'system' FROM public.leads
WHERE branch IS NOT NULL
ON CONFLICT (name) DO NOTHING;

-- 2. Add Foreign Key constraint to profiles.branch_id
-- We use ON UPDATE CASCADE so that renaming a branch in Settings updates all users.
-- We use ON DELETE RESTRICT to prevent deleting a branch if it still has users.
ALTER TABLE public.profiles
DROP CONSTRAINT IF EXISTS fk_profiles_branch;

ALTER TABLE public.profiles
ADD CONSTRAINT fk_profiles_branch
FOREIGN KEY (branch_id)
REFERENCES public.branches(name)
ON UPDATE CASCADE
ON DELETE RESTRICT;

-- 3. Add Foreign Key constraint to leads.branch
-- We use ON UPDATE CASCADE so that renaming a branch in Settings updates all leads.
-- We use ON DELETE RESTRICT to prevent deleting a branch if it still has active lead records.
ALTER TABLE public.leads
DROP CONSTRAINT IF EXISTS fk_leads_branch;

ALTER TABLE public.leads
ADD CONSTRAINT fk_leads_branch
FOREIGN KEY (branch)
REFERENCES public.branches(name)
ON UPDATE CASCADE
ON DELETE RESTRICT;
