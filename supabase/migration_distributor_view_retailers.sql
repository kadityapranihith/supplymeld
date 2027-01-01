-- ============================================================================
-- Run this in Supabase SQL Editor -> New Query
-- 1. Lets Distributors browse all registered Retailers (orders remain private)
-- 2. Uses a SECURITY DEFINER helper to avoid RLS infinite recursion
-- 3. Hardens trigger search_path and blocks cancelling already-delivered orders
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.enforce_profile_update_rules()
returns trigger
language plpgsql
set search_path = public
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

create or replace function public.enforce_order_update_rules()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.id <> old.id
     or new.order_number <> old.order_number
     or new.retailer_id <> old.retailer_id
     or new.distributor_id <> old.distributor_id
     or new.order_text <> old.order_text
     or new.created_at <> old.created_at then
    raise exception 'Order identity and item text cannot be modified.';
  end if;

  if auth.uid() is null then
    return new;
  end if;

  if auth.uid() = old.retailer_id then
    if old.order_status <> 'AMOUNT_PENDING'
       or new.order_status <> 'CANCELLED'
       or new.total_amount is distinct from old.total_amount
       or new.distributor_note is distinct from old.distributor_note
       or new.delivery_status <> old.delivery_status
       or new.payment_status <> old.payment_status then
      raise exception 'Retailers can only cancel orders awaiting amount confirmation.';
    end if;
    return new;
  end if;

  if auth.uid() = old.distributor_id then
    if old.order_status = 'CANCELLED' and new.order_status <> 'CANCELLED' then
      raise exception 'Cancelled orders cannot be reopened.';
    end if;

    if old.delivery_status = 'DELIVERED' and new.order_status = 'CANCELLED' then
      raise exception 'Delivered orders cannot be cancelled.';
    end if;

    if new.order_status <> 'CONFIRMED'
       and (new.delivery_status <> 'PENDING' or new.payment_status <> 'PENDING') then
      raise exception 'Confirm the order amount before updating delivery or payment status.';
    end if;

    return new;
  end if;

  raise exception 'Not authorized to update this order.';
end;
$$;

create or replace function public.is_distributor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'DISTRIBUTOR'
  );
$$;

revoke all on function public.is_distributor() from public;
grant execute on function public.is_distributor() to authenticated;

drop policy if exists "profiles_select_authorized" on public.profiles;
create policy "profiles_select_authorized"
  on public.profiles for select
  to authenticated
  using (
    auth.uid() = id
    or role = 'DISTRIBUTOR'
    or (public.is_distributor() and role = 'RETAILER')
  );

drop policy if exists "retailer_profiles_select_authorized" on public.retailer_profiles;
create policy "retailer_profiles_select_authorized"
  on public.retailer_profiles for select
  to authenticated
  using (
    auth.uid() = user_id
    or public.is_distributor()
  );
