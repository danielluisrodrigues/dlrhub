import { NextResponse } from 'next/server';
import { currentEmail, supabaseAdmin } from '@/lib/supabase/server';
import { inicioDoAcesso } from '@/apps/sem-tela/server';
import { limparCriancas } from '@/apps/sem-tela/familia';

export const runtime = 'nodejs';

/** Salva nome e idade das crianças (até 3). */
export async function POST(req: Request) {
  const email = await currentEmail();
  if (!email) return NextResponse.json({ error: 'Entre de novo' }, { status: 401 });
  if (!(await inicioDoAcesso(email))) return NextResponse.json({ error: 'Sem acesso' }, { status: 403 });

  const b = await req.json().catch(() => null);
  const criancas = limparCriancas(b?.criancas);
  const { error } = await supabaseAdmin()
    .from('sem_tela_familia')
    .upsert({ email, criancas, updated_at: new Date().toISOString() }, { onConflict: 'email' });
  if (error) return NextResponse.json({ error: 'Não deu pra salvar' }, { status: 500 });
  return NextResponse.json({ ok: true, criancas });
}
