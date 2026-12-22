import { NextResponse } from 'next/server';
import { currentEmail, supabaseAdmin } from '@/lib/supabase/server';

export const runtime = 'nodejs';

/** Marca que o tutorial do primeiro acesso já foi visto (vale pra qualquer celular dessa conta). */
export async function POST() {
  const email = await currentEmail();
  if (!email) return NextResponse.json({ error: 'Entre de novo' }, { status: 401 });
  const { error } = await supabaseAdmin().from('sem_tela_familia')
    .upsert({ email, tour_visto_em: new Date().toISOString() }, { onConflict: 'email' });
  return error ? NextResponse.json({ error: 'Não deu pra salvar' }, { status: 500 }) : NextResponse.json({ ok: true });
}
