-- Order bumps a R$ 4,90 (base: bump ~40% da entrada). Aplicado em 21/12/2026.
update product_bumps set price_cents = 490
where bump_product_id in (select id from products where slug in ('troca-kit-rotina','troca-kit-socorro'));

-- Pedidos de teste fora do painel. Aplicado em 21/12/2026.
alter table orders add column if not exists teste boolean not null default false;
update orders set teste = true where email ilike '%@exemplo.test' or email ilike '%@exemplo.com';

-- Origem do pedido (landing / app / upsell / downsell / roleta) pro funil do painel. Aplicado em 21/12/2026.
alter table orders add column if not exists origem text;
