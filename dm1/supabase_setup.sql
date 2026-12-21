-- Cole este script no SQL Editor do Supabase (https://supabase.com) e clique em "Run".
-- 1) Tabela de dados do paciente (cada usuário só lê e edita os próprios dados)
-- 2) Tabela de links de afiliados (todos leem os ativos; APENAS pablo.dyego1@gmail.com cria/edita/exclui)

create table if not exists public.dm1_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  profile jsonb not null default '{}'::jsonb,
  parameters jsonb not null default '{}'::jsonb,
  basal jsonb not null default '{}'::jsonb,
  pen_stock jsonb not null default '{}'::jsonb,
  lab_exams jsonb not null default '[]'::jsonb,
  custom_foods jsonb not null default '[]'::jsonb,
  records jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Migração segura para bancos já existentes da v3.x -> v4.0
alter table public.dm1_profiles add column if not exists pen_stock jsonb not null default '{}'::jsonb;
alter table public.dm1_profiles add column if not exists lab_exams jsonb not null default '[]'::jsonb;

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

-- ============================================================================
-- LINKS DE AFILIADOS (PAINEL EXCLUSIVO DO CRIADOR: pablo.dyego1@gmail.com)
-- ============================================================================
create table if not exists public.dm1_affiliates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  category text not null default 'Insumos',
  badge text not null default '',
  url text not null,
  active boolean not null default true,
  sort_order int not null default 0,
  clicks int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.dm1_affiliates enable row level security;

drop policy if exists "Todos leem afiliados ativos ou criador le todos" on public.dm1_affiliates;
create policy "Todos leem afiliados ativos ou criador le todos"
  on public.dm1_affiliates for select
  using (active = true or lower(coalesce(auth.jwt() ->> 'email', '')) = 'pablo.dyego1@gmail.com');

drop policy if exists "Somente criador insere afiliados" on public.dm1_affiliates;
create policy "Somente criador insere afiliados"
  on public.dm1_affiliates for insert
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = 'pablo.dyego1@gmail.com');

drop policy if exists "Somente criador edita afiliados" on public.dm1_affiliates;
create policy "Somente criador edita afiliados"
  on public.dm1_affiliates for update
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'pablo.dyego1@gmail.com')
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = 'pablo.dyego1@gmail.com');

drop policy if exists "Somente criador exclui afiliados" on public.dm1_affiliates;
create policy "Somente criador exclui afiliados"
  on public.dm1_affiliates for delete
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'pablo.dyego1@gmail.com');

-- Contador seguro de cliques (qualquer usuário pode somar +1 ao clicar num link ativo)
create or replace function public.increment_affiliate_click(link_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.dm1_affiliates
  set clicks = clicks + 1
  where id = link_id and active = true;
$$;

grant execute on function public.increment_affiliate_click(uuid) to anon, authenticated;
