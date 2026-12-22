-- Login com código enviado pelo Resend (limite de pedidos) + entrar direto depois do Pix. Aplicado em 21/12/2026.
create table if not exists public.login_pedidos (
  id bigint generated always as identity primary key,
  email text not null,
  ip text,
  created_at timestamptz not null default now()
);
create index if not exists login_pedidos_email_idx on public.login_pedidos (email, created_at);
create index if not exists login_pedidos_ip_idx on public.login_pedidos (ip, created_at);
alter table public.login_pedidos enable row level security;
alter table public.orders add column if not exists login_usado_em timestamptz;
