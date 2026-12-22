import { NextResponse } from 'next/server';
import { currentEmail, supabaseAdmin } from '@/lib/supabase/server';

export const runtime = 'nodejs';

/** Link de download temporário (10 min), só para quem comprou. */
export async function GET(req: Request, ctx: { params: Promise<{ productId: string }> }) {
  const email = await currentEmail();
  if (!email) return NextResponse.redirect(new URL('/entrar', req.url));
  const { productId } = await ctx.params;
  const db = supabaseAdmin();
  const { data: ent } = await db
    .from('entitlements')
    .select('product:products(file_path)')
    .eq('email', email)
    .eq('product_id', productId)
    .maybeSingle();
  const path = (ent?.product as { file_path?: string } | null)?.file_path;
  if (!path) return NextResponse.json({ error: 'Sem acesso a este material' }, { status: 403 });
  const { data, error } = await db.storage.from('produtos').createSignedUrl(path, 600, { download: true });
  if (error || !data) return NextResponse.json({ error: 'Arquivo não encontrado' }, { status: 404 });
  return NextResponse.redirect(data.signedUrl);
}
