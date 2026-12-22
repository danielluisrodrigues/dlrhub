import { NextResponse } from 'next/server';
import { currentEmail, supabaseAdmin } from '@/lib/supabase/server';
import { pix } from '@/lib/pix';
import { sendCapiEvent } from '@/lib/meta';
import { getBumps } from '@/lib/products';
import { precoDaOferta } from '@/lib/ofertas';

export const runtime = 'nodejs';

const emailOk = (e: string) => /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-z]{2,}$/i.test(e);

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ error: 'Pedido inválido' }, { status: 400 });

  // Compra de dentro do app (conta): vale o e-mail da sessão, nunca o que veio do navegador. Assim o acesso cai sempre na conta certa.
  const sessao = b.conta ? await currentEmail() : null;
  if (b.conta && !sessao) return NextResponse.json({ error: 'Sua sessão expirou. Entre de novo no app.' }, { status: 401 });
  const email = sessao ?? String(b.email || '').trim().toLowerCase();
  let name = String(b.name || '').trim().slice(0, 120);
  const phone = String(b.phone || '').replace(/\D/g, '').slice(0, 13);
  if (!emailOk(email)) return NextResponse.json({ error: 'Confira o seu e-mail' }, { status: 400 });
  const db = supabaseAdmin();
  // Quem já é cliente (logado ou vindo de uma oferta) não digita nome de novo:
  // usa o nome do último pedido; se não houver, a parte antes do @. O Pix não precisa de nome.
  if (name.length < 2 && (sessao || b.oferta)) {
    const { data: ant } = await db.from('orders').select('name').eq('email', email).not('name', 'is', null).order('created_at', { ascending: false }).limit(1).maybeSingle();
    name = String(ant?.name || '').trim().slice(0, 120) || email.split('@')[0].slice(0, 120);
  }
  if (name.length < 2) return NextResponse.json({ error: 'Digite o seu nome' }, { status: 400 });

  const { data: product } = await db
    .from('products')
    .select('id, slug, name, price_cents, bump_product_id, bump_price_cents, active')
    .eq('slug', String(b.slug || ''))
    .maybeSingle();
  if (!product || !product.active) return NextResponse.json({ error: 'Produto indisponível' }, { status: 404 });

  // O preço vem sempre do banco, nunca do navegador.
  // Adicionais escolhidos: só os que existem para este produto, com o preço do banco.
  const pedidos = new Set<string>(!b.oferta && Array.isArray(b.bumps) ? b.bumps.map(String) : []);
  const escolhidos = (await getBumps(product)).filter((x) => pedidos.has(x.slug));
  const { data: bumpRows } = escolhidos.length
    ? await db.from('products').select('id, slug').in('slug', escolhidos.map((x) => x.slug))
    : { data: [] as { id: string; slug: string }[] };
  const bumpIds = (bumpRows || []).map((r) => r.id);
  // Preço especial (upsell, downsell, presente): só se a oferta é desse e-mail, desse produto e está no prazo.
  const especial = b.oferta ? await precoDaOferta(b.oferta, email, product.id) : null;
  if (b.oferta && especial === null) return NextResponse.json({ error: 'Esse preço especial já acabou' }, { status: 410 });
  if (especial?.extras.length) bumpIds.push(...especial.extras); // combo: os outros extras vão junto no mesmo Pix
  const amount = especial ? especial.preco : product.price_cents + escolhidos.reduce((t, x) => t + x.priceCents, 0);

  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || null;
  const { data: order, error } = await db
    .from('orders')
    .insert({
      product_id: product.id,
      with_bump: escolhidos.length > 0, // só o order bump marcado no checkout (combo de oferta não conta)
      origem: especial ? especial.origem : b.conta ? 'app' : null,
      // Pix de mentira (modo mock) ou e-mail de exemplo: não conta no painel.
      teste: process.env.PIX_PROVIDER !== 'efi' || /@(exemplo\.(com|test)|example\.com)$|\.test$/.test(email),
      bump_product_ids: bumpIds,
      amount_cents: amount,
      name,
      email,
      phone: phone || null,
      utm: typeof b.utm === 'object' ? b.utm : null,
      fbp: b.fbp || null,
      fbc: b.fbc || null,
      client_ip: ip,
      user_agent: req.headers.get('user-agent'),
      source_url: typeof b.sourceUrl === 'string' ? b.sourceUrl.slice(0, 500) : null,
    })
    .select('id')
    .single();
  if (error || !order) return NextResponse.json({ error: 'Não deu para criar o pedido' }, { status: 500 });

  const txid = order.id.replace(/-/g, ''); // 32 caracteres, aceito pelo Pix
  try {
    const expiresInSec = 600; // o Pix vale 10 minutos (a Efí recusa o pagamento depois disso)
    const charge = await pix().createCharge({ txid, amountCents: amount, description: product.name, expiresInSec });
    const expiresAt = new Date(Date.now() + expiresInSec * 1000).toISOString();
    await db.from('orders').update({ txid, pix_copia_cola: charge.copiaECola, pix_qr_image: charge.qrImage }).eq('id', order.id);

    sendCapiEvent({
      name: 'InitiateCheckout',
      eventId: `ic-${order.id}`,
      valueCents: amount,
      email,
      phone,
      ip,
      userAgent: req.headers.get('user-agent'),
      fbp: b.fbp,
      fbc: b.fbc,
      sourceUrl: b.sourceUrl,
      contentName: product.name,
    }).catch(() => {});

    return NextResponse.json({ orderId: order.id, amountCents: amount, copiaECola: charge.copiaECola, qrImage: charge.qrImage, expiresAt, mock: process.env.PIX_PROVIDER !== 'efi' });
  } catch (e) {
    console.error('[checkout] pix falhou', e);
    await db.from('orders').update({ status: 'expired' }).eq('id', order.id);
    return NextResponse.json({ error: 'O Pix não foi gerado. Tente de novo em instantes.' }, { status: 502 });
  }
}
