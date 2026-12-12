-- Cole este script no SQL Editor do Supabase (https://supabase.com) e clique em "Run".
-- Cria a tabela de dados do paciente com proteção (Row Level Security):
-- cada usuário só consegue ler e editar os próprios dados.

create table if not exists public.dm1_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  profile jsonb not null default '{}'::jsonb,
  parameters jsonb not null default '{}'::jsonb,
  basal jsonb not null default '{}'::jsonb,
  pen_stock jsonb not null default '{}'::jsonb,
  custom_foods jsonb not null default '[]'::jsonb,
  records jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.dm1_profiles enable row level security;

drop policy if exists "Usuario le seus proprios dados" on public.dm1_profiles;
create policy "Usuario le seus proprios dados"
  on public.dm1_profiles for select
  using (auth.uid() = user_id);

drop policy if exists "Usuario grava seus proprios dados" on public.dm1_profiles;
create policy "Usuario grava seus proprios dados"
  on public.dm1_profiles for insert
  with check (auth.uid() = user_id);

drop policy if exists "Usuario atualiza seus proprios dados" on public.dm1_profiles;
create policy "Usuario atualiza seus proprios dados"
  on public.dm1_profiles for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
