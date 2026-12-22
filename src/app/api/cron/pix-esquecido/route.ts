import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { pixEsquecidoEmail, sendEmail } from '@/lib/email';
import { pages } from '@/products/registry';
import { appDoProduto } from '@/lib/fulfill';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Produto com landing volta pra landing. Extra (vendido só dentro do app) volta pro app. */
function linkDoLembrete(slug: string) {
  const utm = 'utm_source=email&utm_medium=lembrete-pix';
  return pages[slug] ? `${site()}/p/${slug}?${utm}` : `${site()}${appDoProduto(slug)}?${utm}`;
}

const site = () => process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

/**
 * Lembrete de Pix esquecido: 1 e-mail por pedido, de 20 min a 24 h depois de gerar o Pix,
 * só se a pessoa não comprou o mesmo produto depois. Chamar a cada 10–15 min
 * (pg_cron do Supabase ou outro agendador) com o cabeçalho Authorization: Bearer CRON_SECRET.
 */
export async function GET(req: Request) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || req.headers.get('authorization') !== `Bearer ${segredo}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const db = supabaseAdmin();
  const agora = Date.now();
  const { data: pedidos } = await db
    .from('orders')
    .select('id, email, name, product_id, created_at, product:products(name, slug)')
    .eq('status', 'pending')
    .is('lembrete_em', null)
    .lt('created_at', new Date(agora - 20 * 60_000).toISOString())
    .gt('created_at', new Date(agora - 24 * 3600_000).toISOString())
    .limit(50);

  let enviados = 0;
  const vistos = new Set<string>();
  for (const p of pedidos || []) {
    const chave = `${p.email}|${p.product_id}`;
    // Marca primeiro: se duas execuções rodarem juntas, só uma envia.
    const { data: marcado } = await db.from('orders').update({ lembrete_em: new Date().toISOString() }).eq('id', p.id).is('lembrete_em', null).select('id').maybeSingle();
    if (!marcado || vistos.has(chave)) continue;
    vistos.add(chave);

    const { count } = await db.from('orders').select('id', { count: 'exact', head: true })
      .eq('email', p.email).eq('product_id', p.product_id).eq('status', 'paid');
    if (count) continue; // já comprou

    const prod = p.product as unknown as { name: string; slug: string } | null;
    if (!prod) continue;
    await sendEmail(p.email, 'Ficou faltando o Pix', pixEsquecidoEmail({
      name: p.name, product: prod.name, link: linkDoLembrete(prod.slug),
    }));
    enviados++;
  }
  return NextResponse.json({ ok: true, analisados: pedidos?.length ?? 0, enviados });
}
