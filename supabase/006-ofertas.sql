-- Aplicada como migration ofertas_especiais (21/12/2026)
create table if not exists public.ofertas (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  product_id uuid not null references public.products(id),
  price_cents integer not null check (price_cents > 0),
  origem text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  unique (email, product_id, origem)
);
alter table public.ofertas enable row level security;
update public.products set price_cents = 1490, compare_at_cents = null, active = true where slug = 'sem-tela-extra-sono';
alter table public.ofertas add column if not exists extra_product_ids uuid[] not null default '{}'; -- migration ofertas_combo
