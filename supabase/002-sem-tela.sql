-- 30 Dias Sem Tela: progresso do app e produtos (já aplicado no Supabase em 21/12/2026).
create table if not exists sem_tela_progress (
  email text not null,
  day int not null check (day between 1 and 30),
  idx int not null check (idx between 0 and 2),
  done_at timestamptz not null default now(),
  primary key (email, day, idx)
);
alter table sem_tela_progress enable row level security;

insert into products (slug, name, price_cents, compare_at_cents, file_path)
values
  ('sem-tela-extra-datas', 'Pacote Datas Especiais', 790, 1990, null),
  ('sem-tela-extra-sono', 'Rotina do Sono Tranquilo', 790, 1990, null)
on conflict (slug) do nothing;

insert into products (slug, name, price_cents, compare_at_cents, file_path, bump_product_id, bump_price_cents)
select '30-dias-sem-tela', '30 Dias Sem Tela', 990, 4700, null, id, 590
from products where slug = 'sem-tela-extra-datas'
on conflict (slug) do nothing;
