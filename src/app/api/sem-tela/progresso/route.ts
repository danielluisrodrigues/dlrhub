import { NextResponse } from 'next/server';
import { currentEmail, supabaseAdmin } from '@/lib/supabase/server';
import { diaPorNumero } from '@/apps/sem-tela/atividades';
import { inicioDoAcesso } from '@/apps/sem-tela/server';

export const runtime = 'nodejs';

/** Marca ou desmarca uma brincadeira como feita. */
export async function POST(req: Request) {
  const email = await currentEmail();
  if (!email) return NextResponse.json({ error: 'Entre de novo' }, { status: 401 });
  const inicio = await inicioDoAcesso(email);
  if (!inicio) return NextResponse.json({ error: 'Sem acesso' }, { status: 403 });

  const b = await req.json().catch(() => null);
  const day = Number(b?.day);
  const idx = Number(b?.idx);
  if (!Number.isInteger(day) || !Number.isInteger(idx) || idx < 0 || idx > 2) return NextResponse.json({ error: 'Pedido inválido' }, { status: 400 });
  if (!diaPorNumero(day)) return NextResponse.json({ error: 'Dia sem conteúdo' }, { status: 400 });

  const db = supabaseAdmin();
  const { error } = b.done
    ? await db.from('sem_tela_progress').upsert({ email, day, idx }, { onConflict: 'email,day,idx', ignoreDuplicates: true })
    : await db.from('sem_tela_progress').delete().match({ email, day, idx });
  if (error) return NextResponse.json({ error: 'Não deu pra salvar' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
