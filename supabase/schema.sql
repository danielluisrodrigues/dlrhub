-- Hub de produtos: rode isto no SQL Editor do Supabase (uma vez).
create extension if not exists pgcrypto;

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,              -- endereço da página: /p/<slug>
  name text not null,
  price_cents int not null check (price_cents > 0),
  compare_at_cents int,                   -- preço "de" (riscado), opcional
  file_path text,                         -- arquivo no Storage (bucket "produtos")
  bump_product_id uuid references products(id),
  bump_price_cents int,                   -- preço do order bump no checkout deste produto
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id),
  with_bump boolean not null default false,
  amount_cents int not null,
  status text not null default 'pending' check (status in ('pending','paid','expired','refunded')),
  name text,
  email text not null,
  phone text,
  txid text unique,
  pix_copia_cola text,
  pix_qr_image text,
  paid_at timestamptz,
  utm jsonb,
  fbp text,
  fbc text,
  client_ip text,
  user_agent text,
  source_url text,
  created_at timestamptz not null default now()
);
create index if not exists orders_status_created on orders (status, created_at desc);
create index if not exists orders_email on orders (email);

create table if not exists entitlements (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  product_id uuid not null references products(id),
  order_id uuid references orders(id),
  created_at timestamptz not null default now(),
  unique (email, product_id)
);
create index if not exists entitlements_email on entitlements (email);

-- Ninguém lê estas tabelas direto do navegador: só o servidor (chave service_role).
alter table products enable row level security;
alter table orders enable row level security;
alter table entitlements enable row level security;

-- Bucket privado para os PDFs.
insert into storage.buckets (id, name, public) values ('produtos', 'produtos', false)
on conflict (id) do nothing;

-- Produto de exemplo (troque depois).
insert into products (slug, name, price_cents, compare_at_cents, file_path)
values ('exemplo', 'Produto de exemplo', 1990, 4700, 'exemplo/produto.pdf')
on conflict (slug) do nothing;
