-- Skema database Portal Data Klinis Stroke Sign Check.
-- Jalankan sekali di Supabase SQL Editor. Akun petugas RSPON dibuat lewat
-- Authentication > Users (pendaftaran umum dimatikan).

create extension if not exists "pgcrypto";

-- Angka hasil pengolahan video. Tidak ada kolom video, suara, nama, NIK,
-- nomor rekam medis, atau tanggal lahir.
create table if not exists public.recordings (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  group_type text not null check (group_type in ('stroke', 'non_stroke')),
  severity text check (severity in ('ringan_sedang', 'berat')),
  affected text[] not null default '{}',
  non_stroke_kind text check (non_stroke_kind in ('sehat', 'mirip_stroke')),
  age_group text not null check (age_group in ('18-39', '40-59', '60+')),
  metrics jsonb not null,
  keypoints jsonb,
  officer text not null,
  is_sample boolean not null default false,
  batch_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.threshold_proposals (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null check (status in ('pending', 'approved', 'rejected', 'auto_rejected')),
  current_thresholds jsonb not null,
  proposed_thresholds jsonb not null,
  current_rates jsonb not null,
  proposed_rates jsonb not null,
  train_size integer not null,
  note text,
  decided_by text,
  decided_at timestamptz
);

-- Satu baris saja: batas yang sudah disetujui dan dibaca web umum.
create table if not exists public.active_thresholds (
  id integer primary key default 1 check (id = 1),
  thresholds jsonb not null,
  approved_by text,
  approved_at timestamptz
);

create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  at timestamptz not null default now(),
  officer text not null,
  action text not null,
  detail text not null
);

-- Row Level Security: tanpa kebijakan, tidak ada baris yang bisa dibaca.
alter table public.recordings enable row level security;
alter table public.threshold_proposals enable row level security;
alter table public.active_thresholds enable row level security;
alter table public.audit_log enable row level security;

-- Petugas baru dianggap masuk setelah verifikasi dua langkah (aal2).
create or replace function public.is_verified_officer()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
$$;

drop policy if exists "petugas mengelola rekaman" on public.recordings;
create policy "petugas mengelola rekaman" on public.recordings
  for all to authenticated
  using (public.is_verified_officer()) with check (public.is_verified_officer());

drop policy if exists "petugas mengelola usulan" on public.threshold_proposals;
create policy "petugas mengelola usulan" on public.threshold_proposals
  for all to authenticated
  using (public.is_verified_officer()) with check (public.is_verified_officer());

-- Web umum hanya boleh membaca angka batas yang disetujui.
drop policy if exists "semua membaca batas aktif" on public.active_thresholds;
create policy "semua membaca batas aktif" on public.active_thresholds
  for select to anon, authenticated using (true);
drop policy if exists "petugas menyimpan batas aktif" on public.active_thresholds;
create policy "petugas menyimpan batas aktif" on public.active_thresholds
  for insert to authenticated with check (public.is_verified_officer());
drop policy if exists "petugas memperbarui batas aktif" on public.active_thresholds;
create policy "petugas memperbarui batas aktif" on public.active_thresholds
  for update to authenticated
  using (public.is_verified_officer()) with check (public.is_verified_officer());

-- Catatan aktivitas hanya bisa ditambah dan dibaca, tidak bisa diubah atau dihapus.
drop policy if exists "petugas membaca catatan" on public.audit_log;
create policy "petugas membaca catatan" on public.audit_log
  for select to authenticated using (public.is_verified_officer());
drop policy if exists "petugas menambah catatan" on public.audit_log;
create policy "petugas menambah catatan" on public.audit_log
  for insert to authenticated with check (public.is_verified_officer());
