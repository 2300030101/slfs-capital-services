-- Admin Master Data Schema

-- 1. BRANCHES
CREATE TABLE IF NOT EXISTS public.branches (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  name text NOT NULL UNIQUE,
  active boolean DEFAULT true,
  origin text DEFAULT 'custom',
  created_at timestamptz DEFAULT now()
);

-- 2. LOAN TYPES
CREATE TABLE IF NOT EXISTS public.loan_types (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  name text NOT NULL UNIQUE,
  active boolean DEFAULT true,
  origin text DEFAULT 'custom',
  created_at timestamptz DEFAULT now()
);

-- 3. SUB LOAN TYPES
CREATE TABLE IF NOT EXISTS public.sub_loan_types (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  name text NOT NULL,
  parent_loan_type text NOT NULL REFERENCES public.loan_types(name) ON UPDATE CASCADE ON DELETE CASCADE,
  active boolean DEFAULT true,
  origin text DEFAULT 'system',
  created_at timestamptz DEFAULT now(),
  UNIQUE(name, parent_loan_type)
);

-- 4. CHECKLIST ITEMS
CREATE TABLE IF NOT EXISTS public.checklist_items (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  name text NOT NULL UNIQUE,
  mandatory boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- 5. PARTNER BANKS
CREATE TABLE IF NOT EXISTS public.partner_banks (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  name text NOT NULL UNIQUE,
  type text NOT NULL, -- e.g. Private, Public, NBFC
  loan_categories text[] DEFAULT '{}',
  sub_loan_types text[] DEFAULT '{}',
  speed_tag text DEFAULT 'Normal',
  is_recommended boolean DEFAULT false,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- 6. BANK MANAGERS
CREATE TABLE IF NOT EXISTS public.bank_managers (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  name text NOT NULL,
  mobile text NOT NULL,
  bank_id uuid REFERENCES public.partner_banks(id) ON DELETE CASCADE,
  loan_categories text[] DEFAULT '{}',
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- 7. SYSTEM CONFIG
CREATE TABLE IF NOT EXISTS public.system_config (
  id text PRIMARY KEY DEFAULT 'global',
  whatsapp_enabled boolean DEFAULT true,
  lead_creation_enabled boolean DEFAULT true,
  updated_at timestamptz DEFAULT now()
);

-- Populate initial system config
INSERT INTO public.system_config (id, whatsapp_enabled, lead_creation_enabled)
VALUES ('global', true, true)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loan_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sub_loan_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_banks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_managers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_config ENABLE ROW LEVEL SECURITY;

-- ADMIN POLICIES (Full Control)
DROP POLICY IF EXISTS "Admins have full control over branches" ON public.branches;
CREATE POLICY "Admins have full control over branches" ON public.branches FOR ALL USING (auth.uid() IN (SELECT id FROM profiles WHERE role = 'Admin'));

DROP POLICY IF EXISTS "Admins have full control over loan_types" ON public.loan_types;
CREATE POLICY "Admins have full control over loan_types" ON public.loan_types FOR ALL USING (auth.uid() IN (SELECT id FROM profiles WHERE role = 'Admin'));

DROP POLICY IF EXISTS "Admins have full control over sub_loan_types" ON public.sub_loan_types;
CREATE POLICY "Admins have full control over sub_loan_types" ON public.sub_loan_types FOR ALL USING (auth.uid() IN (SELECT id FROM profiles WHERE role = 'Admin'));

DROP POLICY IF EXISTS "Admins have full control over checklist_items" ON public.checklist_items;
CREATE POLICY "Admins have full control over checklist_items" ON public.checklist_items FOR ALL USING (auth.uid() IN (SELECT id FROM profiles WHERE role = 'Admin'));

DROP POLICY IF EXISTS "Admins have full control over partner_banks" ON public.partner_banks;
CREATE POLICY "Admins have full control over partner_banks" ON public.partner_banks FOR ALL USING (auth.uid() IN (SELECT id FROM profiles WHERE role = 'Admin'));

DROP POLICY IF EXISTS "Admins have full control over bank_managers" ON public.bank_managers;
CREATE POLICY "Admins have full control over bank_managers" ON public.bank_managers FOR ALL USING (auth.uid() IN (SELECT id FROM profiles WHERE role = 'Admin'));

DROP POLICY IF EXISTS "Admins have full control over system_config" ON public.system_config;
CREATE POLICY "Admins have full control over system_config" ON public.system_config FOR ALL USING (auth.uid() IN (SELECT id FROM profiles WHERE role = 'Admin'));

-- USER POLICIES (Read Only for everyone authenticated)
DROP POLICY IF EXISTS "Authenticated users can view branches" ON public.branches;
CREATE POLICY "Authenticated users can view branches" ON public.branches FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view loan_types" ON public.loan_types;
CREATE POLICY "Authenticated users can view loan_types" ON public.loan_types FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view sub_loan_types" ON public.sub_loan_types;
CREATE POLICY "Authenticated users can view sub_loan_types" ON public.sub_loan_types FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view checklist_items" ON public.checklist_items;
CREATE POLICY "Authenticated users can view checklist_items" ON public.checklist_items FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view partner_banks" ON public.partner_banks;
CREATE POLICY "Authenticated users can view partner_banks" ON public.partner_banks FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view bank_managers" ON public.bank_managers;
CREATE POLICY "Authenticated users can view bank_managers" ON public.bank_managers FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view system_config" ON public.system_config;
CREATE POLICY "Authenticated users can view system_config" ON public.system_config FOR SELECT USING (auth.role() = 'authenticated');
