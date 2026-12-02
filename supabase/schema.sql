-- MangaSwap Pitești (mangaswap.app) — Supabase Postgres Schema
-- Rulează acest script în Supabase Dashboard -> SQL Editor.

create extension if not exists "pgcrypto";

-- 1. PROFILES (extinde auth.users, fără stocarea pozelor de CI)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  -- GDPR-safe: doar un flag că CI-ul a fost verificat vizual la predarea în Pitești
  ci_visually_verified boolean not null default false,
  ci_verified_at timestamptz,
  ci_verified_by text,
  -- Stripe Customer & Card-on-file pentru opțiunea "Membru Verificat Local (0 lei garanție)"
  stripe_customer_id text,
  default_payment_method_id text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. MANGAS (inventarul curent — 3 volume la lansare)
create table if not exists public.mangas (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  volume_number integer not null default 1,
  author text not null,
  genre text not null,
  language text not null default 'Engleză',
  synopsis text not null,
  condition_notes text not null default 'Stare excelentă · protejat cu folie',
  weekly_price_bani integer not null default 500, -- 500 bani = 5 lei / săptămână
  replacement_value_bani integer not null default 6000, -- 6000 bani = 60 lei valoare de înlocuire
  cover_url text,
  accent_color text not null default '#E63946',
  status text not null default 'available' check (status in ('available', 'rented', 'maintenance')),
  next_available_at timestamptz,
  created_at timestamptz not null default now()
);

-- 3. RENTALS (închirieri + garanții + livrare Pitești)
create table if not exists public.rentals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  manga_id uuid not null references public.mangas(id) on delete restrict,
  protection_mode text not null check (protection_mode in ('verified_local', 'deposit_50')),
  fulfillment_mode text not null check (fulfillment_mode in ('pickup', 'delivery')),
  pickup_spot text,
  pickup_slot text,
  delivery_address text,
  weeks integer not null default 1 check (weeks between 1 and 4),
  rental_fee_bani integer not null,
  deposit_bani integer not null default 0,
  delivery_fee_bani integer not null default 0,
  total_paid_bani integer not null,
  status text not null default 'pending_payment' check (
    status in (
      'pending_payment',
      'paid_awaiting_handoff',
      'active',
      'returned',
      'overdue',
      'damaged_charged',
      'cancelled'
    )
  ),
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id text,
  stripe_deposit_refund_id text,
  stripe_damage_charge_id text,
  due_at timestamptz,
  handed_off_at timestamptz,
  returned_at timestamptz,
  handoff_condition_notes text,
  return_condition_notes text,
  accepted_terms_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Previne închirierea simultană a aceluiași volum de către două persoane
create unique index if not exists one_active_rental_per_manga
  on public.rentals (manga_id)
  where status in ('paid_awaiting_handoff', 'active', 'overdue');

-- 4. WAITLIST ("Anunță-mă când revine")
create table if not exists public.waitlist_entries (
  id uuid primary key default gen_random_uuid(),
  manga_id uuid not null references public.mangas(id) on delete cascade,
  email text not null,
  social_handle text,
  notified boolean not null default false,
  created_at timestamptz not null default now()
);

-- 5. COMMUNITY POLL ("Votează următoarea manga")
create table if not exists public.manga_votes (
  id uuid primary key default gen_random_uuid(),
  title_option text not null,
  voter_email text,
  created_at timestamptz not null default now()
);

-- 6. SUBSCRIPTION EARLY ACCESS (pentru când ajungeți la 15+ volume)
create table if not exists public.subscription_waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  preferred_tier text not null check (preferred_tier in ('reader_15', 'otaku_25')),
  created_at timestamptz not null default now()
);

-- ROW LEVEL SECURITY
alter table public.profiles enable row level security;
alter table public.mangas enable row level security;
alter table public.rentals enable row level security;
alter table public.waitlist_entries enable row level security;
alter table public.manga_votes enable row level security;
alter table public.subscription_waitlist enable row level security;

-- Mangas: vizibile public
drop policy if exists "Mangas public read" on public.mangas;
create policy "Mangas public read"
  on public.mangas for select
  using (true);

-- Profiles: fiecare utilizator își vede propriul profil
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users update own basic profile" on public.profiles;
create policy "Users update own basic profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Rentals: utilizatorii își văd propriile închirieri
drop policy if exists "Users read own rentals" on public.rentals;
create policy "Users read own rentals"
  on public.rentals for select
  using (auth.uid() = user_id);

-- Voturi: citire publică agregată
drop policy if exists "Votes public read" on public.manga_votes;
create policy "Votes public read"
  on public.manga_votes for select
  using (true);

-- SEED DATA: 3 volume de pornire (editează titlurile/prețurile de înlocuire după stocul tău real)
insert into public.mangas (slug, title, volume_number, author, genre, language, synopsis, condition_notes, weekly_price_bani, replacement_value_bani, accent_color, status)
values
  (
    'chainsaw-man-vol-1',
    'Chainsaw Man',
    1,
    'Tatsuki Fujimoto',
    'Action / Dark Fantasy',
    'Engleză',
    'Denji este un tânăr vânat de datorii care fuzionează cu Pochita, demonul drujbă, și devine vânător de demoni.',
    'Stare 10/10 · copie nouă, colțuri impecabile, folie inclusă',
    500,
    6000,
    '#E63946',
    'available'
  ),
  (
    'jujutsu-kaisen-vol-1',
    'Jujutsu Kaisen',
    1,
    'Gege Akutami',
    'Supernatural / Shonen',
    'Engleză',
    'Yuji Itadori înghite un obiect blestemat de grad special și intră în lumea vrăjitorilor Jujutsu pentru a opri blestemele.',
    'Stare 9.5/10 · pagini albe, fără îndoituri pe cotor',
    500,
    6000,
    '#2563EB',
    'available'
  ),
  (
    'death-note-vol-1',
    'Death Note',
    1,
    'Tsugumi Ohba & Takeshi Obata',
    'Thriller / Psychological',
    'Engleză',
    'Light Yagami găsește un caiet supranatural cu care poate ucide pe oricine îi scrie numele — și începe un duel psihologic cu L.',
    'Stare 10/10 · ediție standard, protejată la transport',
    500,
    6500,
    '#111111',
    'available'
  )
on conflict (slug) do nothing;
