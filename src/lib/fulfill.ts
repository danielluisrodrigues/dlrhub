import 'server-only';
import { supabaseAdmin } from './supabase/server';
import { accessEmail, sendEmail } from './email';
import { gerarLogin, linkDeEntrada } from './login';
import { sendCapiEvent } from './meta';
import { pix } from './pix';

/** Pra onde o cliente vai depois de entrar: o app do produto, se tiver; senão a lista de produtos. */
export const appDoProduto = (slug: string) => (/^(30-dias-sem-tela|sem-tela|troca-)/.test(slug) ? '/sem-tela' : '/membros');

const site = () => process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

/**
 * Marca o pedido como pago e libera o acesso. Pode ser chamada várias vezes:
 * só a primeira (status pending -> paid) faz alguma coisa.
 */
export async function fulfillOrder(orderId: string) {
  const db = supabaseAdmin();
  const { data: order } = await db
    .from('orders')
    .update({ status: 'paid', paid_at: new Date().toISOString() })
    .eq('id', orderId)
    .eq('status', 'pending')
    .select('*, product:products(id, name, slug, bump_product_id)')
    .maybeSingle();
  if (!order) return false; // já estava pago (ou não existe)

  const email = String(order.email).toLowerCase();
  const productIds: string[] = [order.product.id];
  if (Array.isArray(order.bump_product_ids) && order.bump_product_ids.length) productIds.push(...order.bump_product_ids);
  else if (order.with_bump && order.product.bump_product_id) productIds.push(order.product.bump_product_id); // pedidos antigos

  await db.from('entitlements').upsert(
    productIds.map((product_id) => ({ email, product_id, order_id: order.id })),
    { onConflict: 'email,product_id', ignoreDuplicates: true },
  );

  const { data: prods } = await db.from('products').select('name').in('id', productIds);
  const names = (prods || []).map((p) => p.name);

  // O botão do e-mail já entra no app (vale 1 hora). Depois disso, o e-mail explica como pedir o código.
  const login = await gerarLogin(email).catch(() => null);
  const app = appDoProduto(order.product.slug);
  await Promise.allSettled([
    sendEmail(email, 'Seu acesso chegou', accessEmail({ name: order.name, products: names, site: site(), link: login ? linkDeEntrada(site(), login.hash, app) : undefined })),
    sendCapiEvent({
      name: 'Purchase',
      eventId: order.id,
      valueCents: order.amount_cents,
      email,
      phone: order.phone,
      ip: order.client_ip,
      userAgent: order.user_agent,
      fbp: order.fbp,
      fbc: order.fbc,
      sourceUrl: order.source_url,
      contentName: order.product.name,
    }),
  ]);
  return true;
}

/** Confere no banco (Efí) e libera se estiver pago. Usado pelo webhook e pela tela do Pix. */
export async function checkAndFulfillByTxid(txid: string) {
  const db = supabaseAdmin();
  const { data: order } = await db.from('orders').select('id, status').eq('txid', txid).maybeSingle();
  if (!order || order.status !== 'pending') return order?.status ?? null;
  if (await pix().isPaid(txid)) {
    await fulfillOrder(order.id);
    return 'paid';
  }
  return 'pending';
}
