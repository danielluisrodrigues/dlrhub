import { NextResponse } from 'next/server';
import { currentEmail, isAdmin, supabaseAdmin } from '@/lib/supabase/server';
import { fulfillOrder } from '@/lib/fulfill';

export const runtime = 'nodejs';

/** Só no modo de teste (PIX_PROVIDER=mock): simula o pagamento de um pedido. Local: liberado; online: só admin. */
export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (process.env.PIX_PROVIDER === 'efi') return NextResponse.json({ error: 'desligado' }, { status: 404 });
  const local = process.env.NODE_ENV !== 'production';
  if (!local && !isAdmin(await currentEmail())) return NextResponse.json({ error: 'só admin' }, { status: 403 });
  const { id } = await ctx.params;
  await supabaseAdmin().from('orders').update({ teste: true }).eq('id', id);
  const done = await fulfillOrder(id);
  return NextResponse.json({ ok: true, done });
}
