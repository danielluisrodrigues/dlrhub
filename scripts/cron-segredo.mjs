// Grava o CRON_SECRET do .env.local no Vault do Supabase sem mostrar o valor:
//   node --env-file=.env.local scripts/cron-segredo.mjs
const r = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/definir_segredo_cron`, {
  method: 'POST',
  headers: { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ valor: process.env.CRON_SECRET }),
});
console.log(r.status, r.ok ? 'segredo gravado' : await r.text());
