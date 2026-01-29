-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. PROFILES (Extends auth.users)
-- This table stores public user information linked to the secure Auth system
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  employee_id text unique not null,
  full_name text not null,
  role text check (role in ('Admin', 'Lead / Manager', 'Employee / Agent')) not null,
  branch_id text not null,
  status text check (status in ('Active', 'Inactive', 'Archived')) default 'Active',
  email text,
  last_login timestamptz,
  created_at timestamptz default now()
);

-- Enable RLS on profiles
alter table public.profiles enable row level security;

-- Profiles Policies
create policy "Public profiles are viewable by everyone"
  on profiles for select
  using ( true );

create policy "Users can update own profile"
  on profiles for update
  using ( auth.uid() = id );

-- 2. LEADS
-- Stores all loan application data
create table public.leads (
  id uuid default uuid_generate_v4() primary key,
  lead_id_readable text unique, -- e.g., "L-1001"
  applicant_name text not null,
  pan_number text,
  aadhaar_number text,
  mobile1 text not null,
  mobile2 text,
  address text,
  employment_type text,
  
  -- Co-applicant details
  co_applicant_name text,
  co_applicant_pan text,
  co_applicant_aadhaar text,
  co_applicant_mobile1 text,
  co_applicant_mobile2 text,

  pin_code text,
  state text,
  lead_type text check (lead_type in ('Fresh', 'Re-login', 'BT')),
  lead_source text,
  generator_mobile text,

  loan_type text,
  sub_loan_type text,
  requested_amount numeric,
  
  branch text not null,
  status text not null, -- Enum from frontend mapping
  
  -- Metadata
  created_at timestamptz default now(),
  created_by uuid references public.profiles(id),
  assigned_to uuid references public.profiles(id),
  
  -- JSON fields for flexibility
  checklist jsonb default '{}'::jsonb,
  bank_details jsonb default '{}'::jsonb
);

-- Enable RLS on leads
alter table public.leads enable row level security;

-- LEAD ACCESS POLICIES (Key Requirement: RBAC)

-- Admin: Can see/edit everything
create policy "Admins can do everything on leads"
  on leads for all
  using ( 
    auth.uid() in ( select id from profiles where role = 'Admin' )
  );

-- Manager: Can see/edit leads in their BRANCH
create policy "Managers can view branch leads"
  on leads for select
  using (
    branch in ( select branch_id from profiles where id = auth.uid() and role = 'Lead / Manager' )
  );

create policy "Managers can update branch leads"
  on leads for update
  using (
    branch in ( select branch_id from profiles where id = auth.uid() and role = 'Lead / Manager' )
  );

create policy "Managers can insert leads"
  on leads for insert
  with check (
    branch in ( select branch_id from profiles where id = auth.uid() and role = 'Lead / Manager' )
  );

-- Agent: Can see/edit ONLY leads they created
create policy "Agents can view own leads"
  on leads for select
  using (
    created_by = auth.uid()
  );

create policy "Agents can update own leads"
  on leads for update
  using (
    created_by = auth.uid()
  );

create policy "Agents can insert leads"
  on leads for insert
  with check (
    created_by = auth.uid()
  );


-- 3. COMMENTS (Timeline / Audit Log)
create table public.comments (
  id uuid default uuid_generate_v4() primary key,
  lead_id uuid references public.leads(id) on delete cascade not null,
  user_id uuid references public.profiles(id), -- Nullable if system generic
  role text, -- Snapshot of role at time of comment
  content text not null,
  type text default 'comment', -- 'comment', 'status_change'
  created_at timestamptz default now()
);

-- Enable RLS on comments
alter table public.comments enable row level security;

create policy "Comments are viewable by lead viewers"
  on comments for select
  using (
    exists ( select 1 from leads where id = leads.id ) -- Simplified: In real app, check lead access
  );

create policy "Users can insert comments"
  on comments for insert
  with check ( auth.uid() = user_id );

-- 4. NOTIFICATIONS
create table public.notifications (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  message text not null,
  lead_id uuid references public.leads(id),
  type text default 'info',
  role_target text, -- 'Admin', 'Lead / Manager', 'Employee / Agent', 'ALL'
  branch_target text,
  user_target uuid references public.profiles(id),
  is_read boolean default false,
  created_at timestamptz default now()
);

alter table public.notifications enable row level security;

create policy "Users view their target notifications"
  on notifications for select
  using (
    user_target = auth.uid() OR
    (role_target = (select role from profiles where id = auth.uid()) AND (branch_target is null OR branch_target = (select branch_id from profiles where id = auth.uid()))) OR
    role_target = 'ALL'
  );

-- Function to handle new user signup automatically
create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role, branch_id, employee_id)
  values (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'full_name', 
    coalesce(new.raw_user_meta_data->>'role', 'Employee / Agent'),
    coalesce(new.raw_user_meta_data->>'branch_id', 'Kurnool'),
    coalesce(new.raw_user_meta_data->>'employee_id', 'TEMP-' || substr(new.id::text, 1, 6))
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to create profile on signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
