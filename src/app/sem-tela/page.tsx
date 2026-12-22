import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { currentEmail, supabaseAdmin } from '@/lib/supabase/server';
import { EXTRAS, inicioDoAcesso, SLUG } from '@/apps/sem-tela/server';
import SemTelaApp from '@/apps/sem-tela/App';
import { limparCriancas } from '@/apps/sem-tela/familia';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Troca a Tela', manifest: '/sem-tela.webmanifest' };

export default async function Page() {
  const email = await currentEmail();
  if (!email) redirect('/entrar');
  const inicio = await inicioDoAcesso(email);
  if (!inicio) redirect(`/p/${SLUG}`);

  const db = supabaseAdmin();
  const [{ data: feitos }, { data: extras }, { data: meus }, { data: fam }] = await Promise.all([
    db.from('sem_tela_progress').select('day, idx').eq('email', email),
    db.from('products').select('id, slug, name, price_cents').in('slug', EXTRAS).eq('active', true),
    db.from('entitlements').select('product_id').eq('email', email),
    db.from('sem_tela_familia').select('criancas, tour_visto_em').eq('email', email).maybeSingle(),
  ]);
  const tenho = new Set((meus || []).map((m) => m.product_id));

  return (
    <SemTelaApp
      email={email}
      criancas={limparCriancas(fam?.criancas)}
      tourVisto={!!fam?.tour_visto_em}
      feitos={(feitos || []).map((f) => `${f.day}-${f.idx}`)}
      extras={(extras || []).map((e) => ({ slug: e.slug, nome: e.name, precoCents: e.price_cents, liberado: tenho.has(e.id) }))}
    />
  );
}
