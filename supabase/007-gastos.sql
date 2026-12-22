-- Gastos (anúncios, ferramentas) para o painel admin. Aplicada em 21/12/2026.
create table if not exists public.gastos (
  id uuid primary key default gen_random_uuid(),
  dia date not null,
  categoria text not null default 'anuncio' check (categoria in ('anuncio','ferramenta','outro')),
  descricao text,
  valor_cents integer not null check (valor_cents >= 0),
  origem text not null default 'manual',
  created_at timestamptz not null default now()
);
create index if not exists gastos_dia_idx on public.gastos (dia);
alter table public.gastos enable row level security;
