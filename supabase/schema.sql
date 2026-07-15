-- Min's Racquet Stringing — schema
-- Run this once in the Supabase SQL editor.

create extension if not exists pgcrypto;

create table clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  notes text,
  share_token text not null unique default encode(gen_random_bytes(24), 'hex'),
  created_at timestamptz not null default now()
);

create table racquets (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  label text not null,
  notes text,
  created_at timestamptz not null default now()
);

create table reels (
  id uuid primary key default gen_random_uuid(),
  string_name text not null,
  gauge text,
  cost numeric(8,2) not null default 0,
  purchase_date date not null default current_date,
  est_jobs int not null default 17,
  retired boolean not null default false,
  created_at timestamptz not null default now()
);

create table jobs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  racquet_id uuid references racquets(id) on delete set null,
  reel_id uuid references reels(id) on delete set null,
  job_date date not null default current_date,
  tension_main int not null,
  tension_cross int,
  price numeric(8,2) not null default 0,
  paid boolean not null default false,
  payment_method text,
  notes text,
  created_at timestamptz not null default now()
);

create index jobs_client_idx on jobs(client_id, job_date desc);
create index jobs_reel_idx on jobs(reel_id);
create index racquets_client_idx on racquets(client_id);

create table string_catalog (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  gauge text not null,
  price numeric(8,2) not null
);

-- All access goes through the server with the service-role key.
-- RLS on with no policies blocks the public anon key entirely.
alter table clients enable row level security;
alter table racquets enable row level security;
alter table reels enable row level security;
alter table jobs enable row level security;
alter table string_catalog enable row level security;

-- Seed: string catalog from the price poster (string price only; labor $15 added at job time)
insert into string_catalog (name, gauge, price) values
  ('Luxilon Alu Power', '1.25mm (16L)', 25),
  ('Babolat RPM Blast', '1.25mm (16L)', 20),
  ('Solinco Hyper-G', '1.25mm (16L)', 15),
  ('Solinco Hyper-G', '1.30mm (16)', 15),
  ('Solinco Mach-10', '1.25mm (16L)', 15),
  ('Solinco Confidential', '1.25mm (16L)', 20),
  ('Solinco Confidential Soft', '1.25mm (16L)', 20),
  ('Signum Pro Plasma HEXtreme', '1.30mm (16)', 10),
  ('Restring Zero', '1.23mm (17)', 20),
  ('Yonex Poly Tour Pro', '1.25mm (16L)', 15),
  ('Yonex Poly Tour Rev', '1.25mm (16L)', 20),
  ('Yonex Poly Tour Air', '1.25mm (16L)', 15),
  ('Yonex Poly Tour Spin', '1.25mm (16L)', 15),
  ('Kirschbaum Orange', '1.23mm (17)', 10),
  ('Toroline O-Toro', '1.23mm (17)', 25),
  ('Head Lynx Tour', '1.25mm (16L)', 15),
  ('Head Hawk Touch', '1.25mm (16L)', 20),
  ('Head Velocity MLT', '1.25mm (17)', 15);
