-- LD Barbearia: banco inicial (Supabase/PostgreSQL)
create extension if not exists pgcrypto;
create extension if not exists btree_gist;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  role text not null default 'customer' check (role in ('customer','barber')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_barber()
returns boolean language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'barber'
  );
$$;

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price_cents integer not null check (price_cents >= 0),
  duration_minutes integer not null check (duration_minutes between 5 and 480),
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.business_settings (
  id boolean primary key default true check (id),
  timezone text not null default 'America/Maceio',
  opening_hours jsonb not null default '{"1":["09:00","19:00"],"2":["09:00","19:00"],"3":["09:00","19:00"],"4":["09:00","19:00"],"5":["09:00","19:00"],"6":["09:00","19:00"]}'::jsonb,
  breaks jsonb not null default '[]'::jsonb,
  days_off date[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete restrict,
  service_id uuid not null references public.services(id) on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  customer_name text not null,
  customer_phone text not null,
  service_name_snapshot text not null,
  price_cents_snapshot integer not null check (price_cents_snapshot >= 0),
  status text not null default 'scheduled' check (status in ('scheduled','completed','cancelled','no_show')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at),
  constraint appointments_no_overlap
    exclude using gist (tstzrange(starts_at, ends_at, '[)') with &&)
    where (status in ('scheduled','completed'))
);

create index if not exists appointments_customer_start_idx
  on public.appointments(customer_id, starts_at desc);
create index if not exists appointments_start_idx
  on public.appointments(starts_at) where status = 'scheduled';

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    coalesce(new.raw_user_meta_data->>'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.business_settings enable row level security;
alter table public.appointments enable row level security;

drop policy if exists "profile read own or barber" on public.profiles;
create policy "profile read own or barber" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or public.is_barber());

drop policy if exists "profile update own basic fields" on public.profiles;
create policy "profile update own basic fields" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()) and role = 'customer');

drop policy if exists "services public read active" on public.services;
create policy "services public read active" on public.services
  for select to anon, authenticated using (active or public.is_barber());

drop policy if exists "services barber manage" on public.services;
create policy "services barber manage" on public.services
  for all to authenticated using (public.is_barber()) with check (public.is_barber());

drop policy if exists "settings public read" on public.business_settings;
create policy "settings public read" on public.business_settings
  for select to anon, authenticated using (true);

drop policy if exists "settings barber manage" on public.business_settings;
create policy "settings barber manage" on public.business_settings
  for all to authenticated using (public.is_barber()) with check (public.is_barber());

drop policy if exists "appointments customer read own or barber" on public.appointments;
create policy "appointments customer read own or barber" on public.appointments
  for select to authenticated using (customer_id = (select auth.uid()) or public.is_barber());

drop policy if exists "appointments customer cancel own future" on public.appointments;
create policy "appointments customer cancel own future" on public.appointments
  for update to authenticated
  using (customer_id = (select auth.uid()) and status = 'scheduled' and starts_at > now())
  with check (customer_id = (select auth.uid()) and status = 'cancelled');

drop policy if exists "appointments barber update" on public.appointments;
create policy "appointments barber update" on public.appointments
  for update to authenticated using (public.is_barber()) with check (public.is_barber());

create or replace function public.book_appointment(
  p_service_id uuid,
  p_starts_at timestamptz,
  p_customer_name text,
  p_customer_phone text
)
returns public.appointments
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_service public.services%rowtype;
  v_appointment public.appointments%rowtype;
begin
  if v_user is null then
    raise exception 'AUTH_REQUIRED' using errcode = '28000';
  end if;
  if length(trim(coalesce(p_customer_name, ''))) not between 2 and 100 then
    raise exception 'INVALID_CUSTOMER_NAME' using errcode = '22023';
  end if;
  if length(regexp_replace(coalesce(p_customer_phone, ''), '\\D', '', 'g')) not between 10 and 13 then
    raise exception 'INVALID_CUSTOMER_PHONE' using errcode = '22023';
  end if;
  if p_starts_at <= now() then
    raise exception 'BOOKING_MUST_BE_FUTURE' using errcode = '22023';
  end if;

  select * into v_service from public.services
  where id = p_service_id and active = true;
  if not found then
    raise exception 'SERVICE_UNAVAILABLE' using errcode = '22023';
  end if;

  insert into public.appointments (
    customer_id, service_id, starts_at, ends_at,
    customer_name, customer_phone, service_name_snapshot, price_cents_snapshot
  ) values (
    v_user, v_service.id, p_starts_at,
    p_starts_at + make_interval(mins => v_service.duration_minutes),
    trim(p_customer_name), regexp_replace(p_customer_phone, '\\D', '', 'g'),
    v_service.name, v_service.price_cents
  ) returning * into v_appointment;

  return v_appointment;
exception
  when exclusion_violation then
    raise exception 'TIME_SLOT_TAKEN' using errcode = '23P01';
end;
$$;

revoke all on function public.book_appointment(uuid, timestamptz, text, text) from public;
grant execute on function public.book_appointment(uuid, timestamptz, text, text) to authenticated;

insert into public.business_settings (id) values (true) on conflict (id) do nothing;

-- Cadastre o barbeiro e promova a conta manualmente depois do primeiro login:
-- update public.profiles set role = 'barber' where id = '<AUTH_USER_UUID>';
