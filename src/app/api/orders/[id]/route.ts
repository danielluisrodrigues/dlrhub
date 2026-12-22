import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { checkAndFulfillByTxid } from '@/lib/fulfill';

export const runtime = 'nodejs';

/** A tela do Pix pergunta aqui a cada poucos segundos. Se o webhook atrasar, conferimos no banco. */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return NextResponse.json({ status: 'unknown' }, { status: 400 });
  const db = supabaseAdmin();
  const { data: order } = await db.from('orders').select('status, txid, created_at').eq('id', id).maybeSingle();
  if (!order) return NextResponse.json({ status: 'unknown' }, { status: 404 });
  let status = order.status;
  const fresh = Date.now() - new Date(order.created_at).getTime() < 60 * 60 * 1000;
  if (status === 'pending' && order.txid && fresh) {
    try {
      status = (await checkAndFulfillByTxid(order.txid)) ?? status;
    } catch (e) {
      console.error('[orders] conferência falhou', e);
    }
  }
  return NextResponse.json({ status });
}
