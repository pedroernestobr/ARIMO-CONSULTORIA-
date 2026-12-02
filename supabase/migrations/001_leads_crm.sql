-- Leads do site e CRM simples
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  nome text not null check (char_length(nome) between 1 and 120),
  whatsapp text not null check (char_length(whatsapp) between 8 and 20),
  empresa text check (char_length(empresa) <= 120),
  faturamento text check (char_length(faturamento) <= 60),
  interesse text not null default 'consultoria' check (interesse in ('consultoria', 'palestra')),
  mensagem text check (char_length(mensagem) <= 1000),
  origem text check (char_length(origem) <= 300),
  status text not null default 'novo'
    check (status in ('novo', 'em_contato', 'diagnostico', 'proposta', 'ganho', 'perdido')),
  valor numeric(12, 2),
  notas text,
  whatsapp_notificado boolean not null default false,
  updated_at timestamptz not null default now()
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_status_idx on public.leads (status);

-- Quem pode abrir o CRM (e-mails de login do Supabase Auth)
create table if not exists public.crm_admins (
  email text primary key
);

create or replace function public.is_crm_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.crm_admins a
    where lower(a.email) = lower(coalesce((select auth.jwt()) ->> 'email', ''))
  );
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists leads_touch on public.leads;
create trigger leads_touch before update on public.leads
for each row execute function public.touch_updated_at();

alter table public.leads enable row level security;
alter table public.crm_admins enable row level security;

-- O site NÃO insere direto: a Edge Function novo-lead grava com a service role.
drop policy if exists "crm le leads" on public.leads;
create policy "crm le leads" on public.leads
  for select to authenticated using ((select public.is_crm_admin()));

drop policy if exists "crm atualiza leads" on public.leads;
create policy "crm atualiza leads" on public.leads
  for update to authenticated
  using ((select public.is_crm_admin()))
  with check ((select public.is_crm_admin()));

drop policy if exists "crm apaga leads" on public.leads;
create policy "crm apaga leads" on public.leads
  for delete to authenticated using ((select public.is_crm_admin()));

drop policy if exists "admin ve a si mesmo" on public.crm_admins;
create policy "admin ve a si mesmo" on public.crm_admins
  for select to authenticated
  using (lower(email) = lower(coalesce((select auth.jwt()) ->> 'email', '')));

revoke all on function public.is_crm_admin() from anon;
