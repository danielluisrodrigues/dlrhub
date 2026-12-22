-- Troca a Tela: vários adicionais (order bumps) por produto, kits novos e nome novo.
create table if not exists product_bumps (
  product_id uuid not null references products(id) on delete cascade,
  bump_product_id uuid not null references products(id) on delete cascade,
  price_cents int not null check (price_cents > 0),
  description text,
  position int not null default 0,
  primary key (product_id, bump_product_id)
);
alter table product_bumps enable row level security;

alter table orders add column if not exists bump_product_ids uuid[] not null default '{}';

insert into products (slug, name, price_cents, file_path) values
  ('troca-kit-socorro', 'Kit Socorro 5 Minutos', 690, null),
  ('troca-kit-rotina', 'Kit Rotina Visual e Combinados da Tela', 790, null)
on conflict (slug) do update set name = excluded.name, price_cents = excluded.price_cents, active = true;

-- Extras antigos saem de venda até terem conteúdo.
update products set active = false where slug in ('sem-tela-extra-datas', 'sem-tela-extra-sono');

-- Produto principal: nome novo; o adicional antigo (coluna única) deixa de valer.
update products set name = 'Troca a Tela', compare_at_cents = null, bump_product_id = null, bump_price_cents = null
where slug = '30-dias-sem-tela';

insert into product_bumps (product_id, bump_product_id, price_cents, description, position)
select m.id, b.id, v.price, v.descr, v.pos
from products m
join (values
  ('troca-kit-rotina', 790, 'Rotina visual feita à mão, os combinados da tela e frases pra desligar sem briga. Imprimir é opcional.', 1),
  ('troca-kit-socorro', 690, '15 brincadeiras de 5 minutos sem material nenhum, pra fila, carro, consultório e restaurante.', 2)
) as v(slug, price, descr, pos) on true
join products b on b.slug = v.slug
where m.slug = '30-dias-sem-tela'
on conflict (product_id, bump_product_id) do update set price_cents = excluded.price_cents, description = excluded.description, position = excluded.position;
