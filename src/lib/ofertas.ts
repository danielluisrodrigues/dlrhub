import 'server-only';
import { supabaseAdmin } from './supabase/server';

/**
 * Preço especial de um extra pra um e-mail, com prazo de verdade (o servidor recusa depois).
 * O "de" mostrado é sempre o preço normal do produto no banco: o que ele custa na aba Extras.
 */

export const PRECO_ESPECIAL: Record<string, number> = {
  'sem-tela-extra-sono': 990,
  'troca-kit-rotina': 490,
  'troca-kit-socorro': 490,
};

export type Oferta = { id: string; slug: string; nome: string; precoCents: number; deCents: number; expiresAt: string; /** nomes dos itens, quando é combo */ itens?: string[] };

/** Cria (ou devolve a que já existe) a oferta desse e-mail pra esse produto e origem. */
export async function criarOferta(email: string, slug: string, origem: string, expiresAt: Date): Promise<Oferta | null> {
  const preco = PRECO_ESPECIAL[slug];
  if (!preco) return null;
  const db = supabaseAdmin();
  const { data: p } = await db.from('products').select('id, name, price_cents, active').eq('slug', slug).maybeSingle();
  if (!p?.active || preco >= p.price_cents) return null;
  await db.from('ofertas').upsert(
    { email, product_id: p.id, price_cents: preco, origem, expires_at: expiresAt.toISOString() },
    { onConflict: 'email,product_id,origem', ignoreDuplicates: true },
  );
  const { data: o } = await db.from('ofertas').select('id, price_cents, expires_at').match({ email, product_id: p.id, origem }).maybeSingle();
  if (!o) return null;
  return { id: o.id, slug, nome: p.name, precoCents: o.price_cents, deCents: p.price_cents, expiresAt: o.expires_at };
}

/** Preço da oferta (e os produtos extras de um combo), se ela é desse e-mail, desse produto e ainda está no prazo. */
export async function precoDaOferta(id: unknown, email: string, productId: string): Promise<{ preco: number; extras: string[]; origem: string } | null> {
  if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/.test(id)) return null;
  const { data: o } = await supabaseAdmin().from('ofertas').select('price_cents, extra_product_ids, origem')
    .match({ id, email, product_id: productId }).gt('expires_at', new Date().toISOString()).maybeSingle();
  return o ? { preco: o.price_cents, extras: o.extra_product_ids || [], origem: String(o.origem).split(':')[0] } : null;
}

/** Slugs de produtos que o e-mail já tem. */
export async function produtosDoEmail(email: string): Promise<Set<string>> {
  const { data } = await supabaseAdmin().from('entitlements').select('product:products(slug)').eq('email', email);
  return new Set((data || []).map((r) => (r.product as unknown as { slug: string } | null)?.slug).filter(Boolean) as string[]);
}

/* ---------- Roleta de 3 giros (presente por completar um dia) ---------- */

export const ORIGEM_ROLETA = 'roleta';
/** Ordem em que os extras entram nos níveis: cada giro soma mais um. */
const ORDEM_ROLETA = ['troca-kit-socorro', 'troca-kit-rotina', 'sem-tela-extra-sono'];
/** Preço por quantidade de extras no nível (1 extra usa o preço especial dele). */
const PRECO_COMBO: Record<number, number> = { 2: 990, 3: 1490 };

export type Degrau = { nivel: number; slugs: string[]; nomes: string[]; precoCents: number; deCents: number };

/** Os níveis da roleta pra esse e-mail, só com os extras que ele ainda não tem. */
export async function degrausRoleta(email: string): Promise<Degrau[]> {
  const tem = await produtosDoEmail(email);
  const { data: prods } = await supabaseAdmin().from('products').select('slug, name, price_cents').in('slug', ORDEM_ROLETA).eq('active', true);
  const faltam = ORDEM_ROLETA.map((s) => prods?.find((p) => p.slug === s)).filter((p) => p && !tem.has(p.slug)) as { slug: string; name: string; price_cents: number }[];
  return faltam.map((_, i) => {
    const itens = faltam.slice(0, i + 1);
    const de = itens.reduce((t, p) => t + p.price_cents, 0);
    const preco = itens.length === 1 ? PRECO_ESPECIAL[itens[0].slug] : PRECO_COMBO[itens.length];
    return { nivel: i + 1, slugs: itens.map((p) => p.slug), nomes: itens.map((p) => p.name), precoCents: Math.min(preco, de - 100), deCents: de };
  });
}

/** Cria a oferta de um nível (combo: primeiro produto + extras). Idempotente por nível. */
export async function criarOfertaNivel(email: string, d: Degrau, expiresAt: Date, origemFixa?: string): Promise<Oferta | null> {
  const db = supabaseAdmin();
  const { data: prods } = await db.from('products').select('id, slug').in('slug', d.slugs);
  const ids = d.slugs.map((s) => prods?.find((p) => p.slug === s)?.id).filter(Boolean) as string[];
  if (ids.length !== d.slugs.length) return null;
  const origem = origemFixa ?? `${ORIGEM_ROLETA}:${d.nivel}`;
  await db.from('ofertas').upsert(
    { email, product_id: ids[0], extra_product_ids: ids.slice(1), price_cents: d.precoCents, origem, expires_at: expiresAt.toISOString() },
    { onConflict: 'email,product_id,origem', ignoreDuplicates: true },
  );
  const { data: o } = await db.from('ofertas').select('id, price_cents, expires_at').match({ email, product_id: ids[0], origem }).maybeSingle();
  if (!o) return null;
  return { id: o.id, slug: d.slugs[0], nome: d.slugs.length === 1 ? d.nomes[0] : `${d.slugs.length} extras`, precoCents: o.price_cents, deCents: d.deCents, expiresAt: o.expires_at, itens: d.nomes };
}

/* ---------- Upsell pós-compra: combo com a Rotina do Sono + os kits que faltam ---------- */

const COMBO_UPSELL = ['sem-tela-extra-sono', 'troca-kit-rotina', 'troca-kit-socorro'];
/** Base: upsell ~2,5x a entrada. Com os 3 extras, R$ 19,90 (no app somam R$ 29,70). */
const PRECO_UPSELL: Record<number, number> = { 1: 990, 2: 1490, 3: 1990 };

/** Combo do upsell pra esse e-mail. Só existe se a pessoa ainda não tem a Rotina do Sono. */
export async function criarOfertaUpsell(email: string, origem: string, expiresAt: Date): Promise<Oferta | null> {
  const tem = await produtosDoEmail(email);
  if (tem.has(COMBO_UPSELL[0])) return null;
  const { data: prods } = await supabaseAdmin().from('products').select('slug, name, price_cents').in('slug', COMBO_UPSELL).eq('active', true);
  const itens = COMBO_UPSELL.map((s) => prods?.find((p) => p.slug === s)).filter((p) => p && !tem.has(p.slug)) as { slug: string; name: string; price_cents: number }[];
  if (!itens.length || itens[0].slug !== COMBO_UPSELL[0]) return null;
  const de = itens.reduce((t, p) => t + p.price_cents, 0);
  const preco = Math.min(PRECO_UPSELL[itens.length], de - 100);
  return criarOfertaNivel(email, { nivel: itens.length, slugs: itens.map((p) => p.slug), nomes: itens.map((p) => p.name), precoCents: preco, deCents: de }, expiresAt, origem);
}
