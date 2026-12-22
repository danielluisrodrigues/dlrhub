-- Aplicada como migration orders_lembrete_pix (21/12/2026)
alter table public.orders add column if not exists lembrete_em timestamptz;
create index if not exists orders_pendentes_idx on public.orders (status, created_at) where status = 'pending';
