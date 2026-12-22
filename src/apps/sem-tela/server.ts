import 'server-only';
import { supabaseAdmin } from '@/lib/supabase/server';

export const SLUG = '30-dias-sem-tela';
export const EXTRAS = ['sem-tela-extra-sono', 'troca-kit-rotina', 'troca-kit-socorro'];

/** Data em que a cliente ganhou acesso ao produto principal, ou null se não tem. */
export async function inicioDoAcesso(email: string): Promise<Date | null> {
  const db = supabaseAdmin();
  const { data } = await db
    .from('entitlements')
    .select('created_at, product:products!inner(slug)')
    .eq('email', email)
    .eq('product.slug', SLUG)
    .maybeSingle();
  return data ? new Date(data.created_at) : null;
}

/** Dados da conta pras páginas de imprimir. Em `npm run dev`, `?demo=1` usa dados de mentira. */
export async function carregarConta(demo: boolean) {
  if (demo && process.env.NODE_ENV !== 'production') {
    return {
      criancas: [{ nome: 'Maria', idade: 3 as const }, { nome: 'João', idade: 5 as const }],
      feitos: ['1-0', '1-1', '1-2', '2-0', '2-1', '2-2', '3-0', '3-1', '3-2', '4-0'],
    };
  }
  const { currentEmail } = await import('@/lib/supabase/server');
  const { redirect } = await import('next/navigation');
  const { limparCriancas } = await import('./familia');
  const email = await currentEmail();
  if (!email) redirect('/entrar');
  if (!(await inicioDoAcesso(email!))) redirect(`/p/${SLUG}`);
  const db = supabaseAdmin();
  const [{ data: feitos }, { data: fam }] = await Promise.all([
    db.from('sem_tela_progress').select('day, idx').eq('email', email!),
    db.from('sem_tela_familia').select('criancas').eq('email', email!).maybeSingle(),
  ]);
  return {
    criancas: limparCriancas(fam?.criancas),
    feitos: (feitos || []).map((f) => `${f.day}-${f.idx}`),
  };
}
