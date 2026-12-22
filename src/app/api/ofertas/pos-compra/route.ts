import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { criarOferta, criarOfertaUpsell, produtosDoEmail } from '@/lib/ofertas';
import { SLUG } from '@/apps/sem-tela/server';

export const runtime = 'nodejs';

const MINUTOS = 30;
const DOWNSELL = ['troca-kit-socorro', 'troca-kit-rotina'];

/** Oferta logo depois do Pix pago: primeiro o upsell, e se a pessoa recusar, o downsell. */
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const orderId = String(b?.orderId || '');
  if (!/^[0-9a-f-]{36}$/.test(orderId)) return NextResponse.json({ oferta: null }, { status: 400 });
  const db = supabaseAdmin();
  const { data: order } = await db.from('orders').select('email, name, status, paid_at, product:products(slug)').eq('id', orderId).maybeSingle();
  const slug = (order?.product as unknown as { slug: string } | null)?.slug;
  if (!order || order.status !== 'paid' || slug !== SLUG) return NextResponse.json({ oferta: null });
  // Só logo depois da compra.
  if (!order.paid_at || Date.now() - new Date(order.paid_at).getTime() > 2 * 3600_000) return NextResponse.json({ oferta: null });

  const tem = await produtosDoEmail(order.email);
  const prazo = new Date(Date.now() + MINUTOS * 60_000);
  const etapa = b?.etapa === 'downsell' ? 'downsell' : 'upsell';
  let oferta = null;
  let usada: 'upsell' | 'downsell' = etapa;
  // Upsell: combo (Rotina do Sono + kits que faltam). Downsell: a Rotina do Sono sozinha; se já tem, um kit.
  if (etapa === 'upsell') oferta = await criarOfertaUpsell(order.email, `upsell:${orderId}`, prazo);
  if (!oferta) {
    usada = 'downsell';
    // (só se o upsell era combo; se era a Rotina sozinha, repetir seria a mesma oferta)
    if (!tem.has('sem-tela-extra-sono') && DOWNSELL.some((k) => !tem.has(k))) oferta = await criarOferta(order.email, 'sem-tela-extra-sono', `downsell:${orderId}`, prazo);
    const kit = DOWNSELL.find((k) => !tem.has(k));
    if (!oferta && kit) oferta = await criarOferta(order.email, kit, `downsell:${orderId}`, prazo);
  }
  return NextResponse.json({ etapa: usada, oferta, name: order.name, email: order.email });
}
