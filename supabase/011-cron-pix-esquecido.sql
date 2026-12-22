-- Lembrete de Pix esquecido: o Supabase chama o site a cada 15 min.
-- O segredo fica no Vault (nunca no texto do agendamento). Gravado por scripts/cron-segredo.mjs.
create extension if not exists pg_cron;
create extension if not exists pg_net;

create or replace function public.definir_segredo_cron(valor text)
returns void language plpgsql security definer set search_path = public, vault as $$
begin
  if exists (select 1 from vault.secrets where name = 'cron_secret') then
    perform vault.update_secret((select id from vault.secrets where name = 'cron_secret'), valor);
  else
    perform vault.create_secret(valor, 'cron_secret');
  end if;
end $$;
revoke all on function public.definir_segredo_cron(text) from public, anon, authenticated;
grant execute on function public.definir_segredo_cron(text) to service_role;

select cron.unschedule('pix-esquecido') where exists (select 1 from cron.job where jobname = 'pix-esquecido');
select cron.schedule('pix-esquecido', '*/15 * * * *', $$
  select net.http_get(
    url := 'https://dlrdigital.app/api/cron/pix-esquecido',
    headers := jsonb_build_object('Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')),
    timeout_milliseconds := 20000
  );
$$);
