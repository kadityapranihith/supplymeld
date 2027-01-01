-- ============================================================================
-- Run this ONLY if you already ran the earlier schema.sql with phone required.
-- Switches public.profiles to Email required (unique) + Phone optional.
-- ============================================================================

alter table public.profiles
  alter column email set not null,
  alter column phone drop not null;

alter table public.profiles
  drop constraint if exists profiles_phone_key;

alter table public.profiles
  drop constraint if exists profiles_phone_check;

alter table public.profiles
  add constraint profiles_phone_check
  check (phone is null or char_length(trim(phone)) >= 8);

alter table public.profiles
  drop constraint if exists profiles_email_check;

alter table public.profiles
  add constraint profiles_email_check
  check (char_length(trim(email)) > 0);
