-- DEPATHON Registration & Admin System Schema
-- Run this script in your Supabase SQL Editor to provision tables, constraints,
-- Row Level Security (RLS) policies, and secure RPCs.

create extension if not exists pgcrypto;

-- ============================================================================
-- 1. Tables
-- ============================================================================

create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'ADMIN' check (role in ('ADMIN', 'SUPER_ADMIN')),
  created_at timestamptz not null default now()
);

create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  registration_number text not null unique check (registration_number ~ '^DEP-2026-[0-9]{4,}$'),
  team_size smallint not null check (team_size between 1 and 4),
  leader_name text not null check (char_length(trim(leader_name)) > 0),
  leader_email text not null check (char_length(trim(leader_email)) > 0),
  leader_phone text not null check (char_length(trim(leader_phone)) >= 10),
  academic_year text not null check (academic_year in ('First Year', 'Second Year')),
  department text not null check (char_length(trim(department)) > 0),
  payment_status text not null default 'PENDING' check (
    payment_status in ('PENDING', 'UNDER_REVIEW', 'VERIFIED', 'REJECTED')
  ),
  registration_status text not null default 'AWAITING_PAYMENT' check (
    registration_status in ('AWAITING_PAYMENT', 'UNDER_REVIEW', 'CONFIRMED')
  ),
  created_at timestamptz not null default now()
);

create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.registrations(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) > 0),
  email text not null check (char_length(trim(email)) > 0),
  phone text not null check (char_length(trim(phone)) >= 10),
  academic_year text not null check (academic_year in ('First Year', 'Second Year')),
  department text not null check (char_length(trim(department)) > 0),
  participant_role text not null check (participant_role in ('LEADER', 'MEMBER')),
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null unique references public.registrations(id) on delete cascade,
  amount integer not null default 60 check (amount = 60),
  payment_status text not null default 'PENDING' check (
    payment_status in ('PENDING', 'UNDER_REVIEW', 'VERIFIED', 'REJECTED')
  ),
  transaction_reference text not null default '',
  payment_screenshot_path text,
  verified_by uuid references public.admin_users(id) on delete set null,
  verified_at timestamptz,
  rejection_reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.registrations(id) on delete cascade,
  action text not null check (action in ('VERIFIED', 'REJECTED')),
  reason text,
  admin_id uuid not null references public.admin_users(id) on delete restrict,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 2. Indexes
-- ============================================================================

create index if not exists idx_registrations_number on public.registrations (registration_number);
create index if not exists idx_registrations_payment_status on public.registrations (payment_status);
create index if not exists idx_registrations_created_at on public.registrations (created_at desc);
create index if not exists idx_participants_registration_id on public.participants (registration_id);
create index if not exists idx_payments_registration_id on public.payments (registration_id);
create index if not exists idx_audit_logs_registration_id on public.audit_logs (registration_id);
create index if not exists idx_audit_logs_created_at on public.audit_logs (created_at desc);

-- ============================================================================
-- 3. Helper Functions & Registration Number Sequence
-- ============================================================================

create sequence if not exists public.depathon_registration_seq start 1 increment 1;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where auth_user_id = auth.uid()
  );
$$;

create or replace function public.next_registration_number()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  seq_val bigint;
begin
  seq_val := nextval('public.depathon_registration_seq');
  return 'DEP-2026-' || lpad(seq_val::text, 4, '0');
end;
$$;

-- ============================================================================
-- 4. Row Level Security (RLS)
-- ============================================================================

alter table public.admin_users enable row level security;
alter table public.registrations enable row level security;
alter table public.participants enable row level security;
alter table public.payments enable row level security;
alter table public.audit_logs enable row level security;

-- admin_users: only authenticated admins can view admin records
drop policy if exists "Admins can view admin_users" on public.admin_users;
create policy "Admins can view admin_users"
  on public.admin_users
  for select
  to authenticated
  using (public.is_admin());

-- registrations: public can insert ONLY in initial PENDING / AWAITING_PAYMENT state
drop policy if exists "Public can create pending registrations" on public.registrations;
create policy "Public can create pending registrations"
  on public.registrations
  for insert
  to anon, authenticated
  with check (
    payment_status = 'PENDING'
    and registration_status = 'AWAITING_PAYMENT'
  );

-- registrations: only admins can read or update all registration rows (protects PII)
drop policy if exists "Admins can view all registrations" on public.registrations;
create policy "Admins can view all registrations"
  on public.registrations
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can update registrations" on public.registrations;
create policy "Admins can update registrations"
  on public.registrations
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- participants: public can insert during registration; only admins can read/update
drop policy if exists "Public can insert participants" on public.participants;
create policy "Public can insert participants"
  on public.participants
  for insert
  to anon, authenticated
  with check (
    exists (
      select 1
      from public.registrations r
      where r.id = registration_id
        and r.payment_status = 'PENDING'
        and r.registration_status = 'AWAITING_PAYMENT'
    )
  );

drop policy if exists "Admins can view all participants" on public.participants;
create policy "Admins can view all participants"
  on public.participants
  for select
  to authenticated
  using (public.is_admin());

-- payments: public can insert initial PENDING payment of ₹60 with no verification fields
drop policy if exists "Public can create pending payment" on public.payments;
create policy "Public can create pending payment"
  on public.payments
  for insert
  to anon, authenticated
  with check (
    amount = 60
    and payment_status = 'PENDING'
    and verified_by is null
    and verified_at is null
    and rejection_reason is null
  );

-- payments: only admins can read or update (verify/reject) payments
drop policy if exists "Admins can view all payments" on public.payments;
create policy "Admins can view all payments"
  on public.payments
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can verify or reject payments" on public.payments;
create policy "Admins can verify or reject payments"
  on public.payments
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- audit_logs: admin-only read & append
drop policy if exists "Admins can view audit logs" on public.audit_logs;
create policy "Admins can view audit logs"
  on public.audit_logs
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert audit logs" on public.audit_logs;
create policy "Admins can insert audit logs"
  on public.audit_logs
  for insert
  to authenticated
  with check (public.is_admin());

-- ============================================================================
-- 5. Security-Definer RPCs for Public Registration Lookup & Payment Claim
--    (Prevents exposing all participant PII via broad SELECT policies and
--     ensures registrants can never self-verify payments.)
-- ============================================================================

create or replace function public.submit_payment_claim(
  p_registration_id uuid,
  p_transaction_reference text,
  p_screenshot_path text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_reg public.registrations;
begin
  if char_length(trim(coalesce(p_transaction_reference, ''))) = 0 then
    raise exception 'Transaction reference is required';
  end if;

  select * into v_reg
  from public.registrations
  where id = p_registration_id
  for update;

  if not found then
    raise exception 'Registration not found';
  end if;

  if v_reg.payment_status = 'VERIFIED' then
    raise exception 'Payment is already verified';
  end if;

  update public.payments
  set
    payment_status = 'UNDER_REVIEW',
    transaction_reference = trim(p_transaction_reference),
    payment_screenshot_path = coalesce(p_screenshot_path, payment_screenshot_path),
    rejection_reason = null
  where registration_id = p_registration_id;

  update public.registrations
  set
    payment_status = 'UNDER_REVIEW',
    registration_status = 'UNDER_REVIEW'
  where id = p_registration_id;

  return public.get_registration_by_identifier(v_reg.registration_number);
end;
$$;

create or replace function public.get_registration_by_identifier(p_identifier text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_reg public.registrations;
  v_participants jsonb;
  v_payment jsonb;
begin
  select * into v_reg
  from public.registrations
  where id::text = trim(p_identifier)
     or upper(registration_number) = upper(trim(p_identifier))
  limit 1;

  if not found then
    return null;
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', p.id,
        'registrationId', p.registration_id,
        'fullName', p.full_name,
        'email', p.email,
        'phone', p.phone,
        'academicYear', p.academic_year,
        'department', p.department,
        'role', p.participant_role
      )
      order by case when p.participant_role = 'LEADER' then 0 else 1 end, p.created_at
    ),
    '[]'::jsonb
  )
  into v_participants
  from public.participants p
  where p.registration_id = v_reg.id;

  select jsonb_build_object(
    'id', pay.id,
    'registrationId', pay.registration_id,
    'amount', pay.amount,
    'paymentStatus', pay.payment_status,
    'transactionReference', pay.transaction_reference,
    'paymentScreenshotDataUrl', pay.payment_screenshot_path,
    'verifiedBy', pay.verified_by,
    'verifiedAt', pay.verified_at,
    'rejectionReason', pay.rejection_reason,
    'createdAt', pay.created_at
  )
  into v_payment
  from public.payments pay
  where pay.registration_id = v_reg.id
  limit 1;

  return jsonb_build_object(
    'id', v_reg.id,
    'registrationNumber', v_reg.registration_number,
    'teamSize', v_reg.team_size,
    'leaderName', v_reg.leader_name,
    'leaderEmail', v_reg.leader_email,
    'leaderPhone', v_reg.leader_phone,
    'academicYear', v_reg.academic_year,
    'department', v_reg.department,
    'paymentStatus', v_reg.payment_status,
    'registrationStatus', v_reg.registration_status,
    'participants', v_participants,
    'payment', v_payment,
    'createdAt', v_reg.created_at
  );
end;
$$;

grant execute on function public.next_registration_number() to anon, authenticated;
grant execute on function public.submit_payment_claim(uuid, text, text) to anon, authenticated;
grant execute on function public.get_registration_by_identifier(text) to anon, authenticated;
