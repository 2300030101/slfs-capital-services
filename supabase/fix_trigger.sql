-- FIX: Update the trigger function to handle missing metadata
-- This is needed because the Supabase Dashboard doesn't properly send metadata during user creation

create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role, branch_id, employee_id)
  values (
    new.id, 
    new.email, 
    -- Fix: Default to 'System User' if full_name is missing (dashboard creation)
    coalesce(new.raw_user_meta_data->>'full_name', 'System User'), 
    coalesce(new.raw_user_meta_data->>'role', 'Employee / Agent'),
    coalesce(new.raw_user_meta_data->>'branch_id', 'Kurnool'),
    coalesce(new.raw_user_meta_data->>'employee_id', 'TEMP-' || substr(new.id::text, 1, 6))
  );
  return new;
end;
$$ language plpgsql security definer;
