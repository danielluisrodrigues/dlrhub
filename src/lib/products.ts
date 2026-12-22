import 'server-only';
import { supabaseAdmin } from './supabase/server';

export type ProductView = {
  slug: string;
  name: string;
  priceCents: number;
  compareAtCents: number | null;
  bumps: Bump[];
};

export type Bump = { slug: string; name: string; priceCents: number; description: string | null };

export async function getProduct(slug: string): Promise<ProductView | null> {
  const db = supabaseAdmin();
  const { data: p } = await db
    .from('products')
    .select('slug, name, price_cents, compare_at_cents, bump_product_id, bump_price_cents, active')
    .eq('slug', slug)
    .maybeSingle();
  if (!p || !p.active) return null;
  return { slug: p.slug, name: p.name, priceCents: p.price_cents, compareAtCents: p.compare_at_cents, bumps: await getBumps(p) };
}

type BumpSource = { id?: string; bump_product_id: string | null; bump_price_cents: number | null };

/** Adicionais do checkout: a tabela product_bumps, ou a coluna antiga (um só) se a tabela estiver vazia. */
export async function getBumps(p: BumpSource & { slug: string }): Promise<Bump[]> {
  const db = supabaseAdmin();
  const { data: prod } = await db.from('products').select('id').eq('slug', p.slug).maybeSingle();
  if (!prod) return [];
  const { data: rows } = await db
    .from('product_bumps')
    .select('price_cents, description, position, bump:products!product_bumps_bump_product_id_fkey(slug, name, active)')
    .eq('product_id', prod.id)
    .order('position');
  const list = (rows || [])
    .map((r) => ({ r, b: r.bump as unknown as { slug: string; name: string; active: boolean } | null }))
    .filter(({ b }) => b?.active)
    .map(({ r, b }) => ({ slug: b!.slug, name: b!.name, priceCents: r.price_cents, description: r.description }));
  if (list.length || !p.bump_product_id || !p.bump_price_cents) return list;
  const { data: b } = await db.from('products').select('slug, name, active').eq('id', p.bump_product_id).maybeSingle();
  return b?.active ? [{ slug: b.slug, name: b.name, priceCents: p.bump_price_cents, description: null }] : [];
}

export const brl = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
