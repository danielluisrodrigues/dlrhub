import { NextResponse } from 'next/server';
import { currentEmail, supabaseAdmin } from '@/lib/supabase/server';
import { criarOfertaNivel, degrausRoleta, ORIGEM_ROLETA, type Oferta } from '@/lib/ofertas';
import { inicioDoAcesso } from '@/apps/sem-tela/server';

export const runtime = 'nodejs';

const HORAS = 48;

/**
 * Roleta de 3 giros, presente por completar um dia. A regra está escrita na tela:
 * cada giro sobe um nível (mais extras no combo), até todos os extras pelo preço do último nível.
 * Nada é sorteado. O prazo de 48 h conta do primeiro giro.
 */
async function estado(email: string) {
  const degraus = await degrausRoleta(email);
  const { data: rows } = await supabaseAdmin().from('ofertas').select('origem, expires_at').eq('email', email).like('origem', `${ORIGEM_ROLETA}:%`);
  const giros = Math.min(degraus.length, Math.max(0, ...(rows || []).map((r) => Number(r.origem.split(':')[1]) || 0)));
  const expiresAt = rows?.[0]?.expires_at ? new Date(rows[0].expires_at) : null;
  return { degraus, giros, expiresAt };
}

async function resposta(email: string, s: Awaited<ReturnType<typeof estado>>) {
  let oferta: Oferta | null = null;
  if (s.giros > 0 && s.expiresAt) oferta = await criarOfertaNivel(email, s.degraus[s.giros - 1], s.expiresAt);
  return NextResponse.json({ degraus: s.degraus, giros: s.giros, oferta, expiresAt: s.expiresAt?.toISOString() ?? null });
}

export async function GET() {
  const email = await currentEmail();
  if (!email) return NextResponse.json({ error: 'Entre de novo' }, { status: 401 });
  return resposta(email, await estado(email));
}

/** Um giro: sobe um nível. */
export async function POST() {
  const email = await currentEmail();
  if (!email) return NextResponse.json({ error: 'Entre de novo' }, { status: 401 });
  if (!(await inicioDoAcesso(email))) return NextResponse.json({ error: 'Sem acesso' }, { status: 403 });
  const { data: feitos } = await supabaseAdmin().from('sem_tela_progress').select('day').eq('email', email);
  const porDia = new Map<number, number>();
  for (const f of feitos || []) porDia.set(f.day, (porDia.get(f.day) || 0) + 1);
  if (![...porDia.values()].some((n) => n >= 3)) return NextResponse.json({ error: 'Complete um dia primeiro' }, { status: 403 });

  const s = await estado(email);
  if (!s.degraus.length) return NextResponse.json({ error: 'Você já tem todos os extras' }, { status: 409 });
  if (s.expiresAt && s.expiresAt.getTime() < Date.now()) return resposta(email, s);
  if (s.giros < s.degraus.length) {
    const prazo = s.expiresAt ?? new Date(Date.now() + HORAS * 3600_000);
    await criarOfertaNivel(email, s.degraus[s.giros], prazo);
    s.giros += 1;
    s.expiresAt = prazo;
  }
  return resposta(email, s);
}
