-- Tutorial do primeiro acesso (salvo na conta). Aplicado em 21/12/2026.
alter table public.sem_tela_familia add column if not exists tour_visto_em timestamptz;
