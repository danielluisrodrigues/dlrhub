-- Aplicada como migration sem_tela_familia (21/12/2026)
create table if not exists public.sem_tela_familia (
  email text primary key,
  criancas jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.sem_tela_familia enable row level security;
