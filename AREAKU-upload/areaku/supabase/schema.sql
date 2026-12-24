-- =====================================================================
-- AREAKU · Skema Supabase (jalankan di SQL Editor proyek yang SUDAH ADA)
-- Semua tabel berawalan areaku_ supaya bisa satu proyek dengan aplikasi lain,
-- jadi tidak perlu membuat proyek Supabase baru (batas gratis 2 proyek aktif).
-- =====================================================================

create table if not exists areaku_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  role text not null default 'buyer' check (role in ('buyer','seller','admin')),
  buyer_pro_until date,
  created_at timestamptz default now()
);

create table if not exists areaku_vendors (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references areaku_profiles(id) on delete cascade,
  name text not null,
  category text not null check (category in ('gerobak','pkl','pasar')),
  hours text,
  days smallint[] default '{1,1,1,1,0,1,1}',
  area text,
  is_open boolean default false,
  lat double precision,
  lng double precision,
  last_seen timestamptz,
  verified boolean default false,
  suspended boolean default false,
  pro_until date,
  spotlight_date date,
  rating numeric(2,1) default 0,
  reviews int default 0,
  views int default 0,
  created_at timestamptz default now()
);

create table if not exists areaku_menu (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references areaku_vendors(id) on delete cascade,
  name text not null,
  price int not null default 0,
  available boolean default true
);

create table if not exists areaku_favorites (
  user_id uuid references areaku_profiles(id) on delete cascade,
  vendor_id uuid references areaku_vendors(id) on delete cascade,
  notify boolean default true,
  primary key (user_id, vendor_id)
);

create table if not exists areaku_reports (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid references areaku_vendors(id) on delete cascade,
  reporter_id uuid references areaku_profiles(id) on delete set null,
  reason text not null,
  status text default 'baru' check (status in ('baru','selesai','ditolak')),
  created_at timestamptz default now()
);

create table if not exists areaku_sponsors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  package text default 'Barter',
  fee int default 0,
  voucher text,
  active boolean default true
);

-- ---------- Keamanan (Row Level Security)
alter table areaku_profiles  enable row level security;
alter table areaku_vendors   enable row level security;
alter table areaku_menu      enable row level security;
alter table areaku_favorites enable row level security;
alter table areaku_reports   enable row level security;
alter table areaku_sponsors  enable row level security;

create or replace function areaku_is_admin() returns boolean language sql stable security definer as $$
  select exists (select 1 from areaku_profiles where id = auth.uid() and role = 'admin');
$$;

-- profil: lihat & ubah milik sendiri; admin semua
create policy "profil sendiri" on areaku_profiles for all using (id = auth.uid() or areaku_is_admin()) with check (id = auth.uid() or areaku_is_admin());

-- lapak: publik melihat yang terverifikasi & aktif; pemilik mengelola miliknya; admin semua
create policy "lapak publik" on areaku_vendors for select using ((verified and not suspended) or owner_id = auth.uid() or areaku_is_admin());
create policy "lapak pemilik insert" on areaku_vendors for insert with check (owner_id = auth.uid());
create policy "lapak pemilik update" on areaku_vendors for update using (owner_id = auth.uid() or areaku_is_admin());
create policy "lapak admin hapus" on areaku_vendors for delete using (areaku_is_admin());

-- menu: publik baca; pemilik lapak / admin ubah
create policy "menu publik" on areaku_menu for select using (true);
create policy "menu pemilik" on areaku_menu for all using (exists (select 1 from areaku_vendors v where v.id = vendor_id and (v.owner_id = auth.uid() or areaku_is_admin())));

create policy "favorit sendiri" on areaku_favorites for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "lapor siapa saja" on areaku_reports for insert with check (auth.uid() is not null);
create policy "laporan admin" on areaku_reports for select using (areaku_is_admin());
create policy "laporan admin ubah" on areaku_reports for update using (areaku_is_admin());
create policy "sponsor publik" on areaku_sponsors for select using (active or areaku_is_admin());
create policy "sponsor admin" on areaku_sponsors for all using (areaku_is_admin());

-- ---------- Real-time: peta pembeli langsung berubah saat pedagang buka/tutup
alter publication supabase_realtime add table areaku_vendors;

-- ---------- Menjadikan akun sebagai admin (jalankan setelah akun dibuat di Authentication):
-- update areaku_profiles set role = 'admin' where id = (select id from auth.users where email = 'admin@areaku.id');
