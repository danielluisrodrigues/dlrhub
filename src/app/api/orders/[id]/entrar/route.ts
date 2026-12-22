import { NextResponse } from 'next/server';
import { supabaseAdmin, supabaseAuth } from '@/lib/supabase/server';
import { gerarLogin } from '@/lib/login';
import { appDoProduto } from '@/lib/fulfill';

export const runtime = 'nodejs';

/**
 * Botão "Abrir o app" da tela de Pix pago: entra direto, sem código.
 * Só funciona uma vez, até 1 hora depois do pagamento, e só pra quem tem o número do pedido
 * (que fica só no navegador que gerou o Pix).
 */
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const origem = new URL(req.url).origin;
  const cair = (p: string) => NextResponse.redirect(new URL(p, origem));
  if (!/^[0-9a-f-]{36}$/.test(id)) return cair('/entrar');

  const db = supabaseAdmin();
  const { data: o } = await db.from('orders')
    .update({ login_usado_em: new Date().toISOString() })
    .eq('id', id).eq('status', 'paid').is('login_usado_em', null)
    .gte('paid_at', new Date(Date.now() - 3600_000).toISOString())
    .select('email, product:products(slug)').maybeSingle();
  if (!o) return cair('/entrar');

  const login = await gerarLogin(String(o.email).toLowerCase());
  if (!login) return cair('/entrar');
  const sb = await supabaseAuth();
  const { error } = await sb.auth.verifyOtp({ token_hash: login.hash, type: 'magiclink' });
  if (error) return cair('/entrar');
  return cair(appDoProduto((o.product as unknown as { slug: string } | null)?.slug ?? ''));
}
