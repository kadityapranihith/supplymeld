-- ============================================================================
-- Run this in Supabase SQL Editor -> New Query
-- Fixes "infinite recursion detected in policy for relation profiles" when
-- retailers or distributors update their own name or phone number.
-- ============================================================================

create or replace function public.enforce_profile_update_rules()
returns trigger
language plpgsql
as $$
begin
  if auth.uid() is null then
    return new;
  end if;

  if new.id <> old.id or new.role <> old.role or new.email <> old.email then
    raise exception 'Profile ID, email, and role cannot be changed.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_profiles_enforce_rules on public.profiles;
create trigger trg_profiles_enforce_rules
  before update on public.profiles
  for each row execute function public.enforce_profile_update_rules();

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);
