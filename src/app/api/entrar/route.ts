import { NextResponse } from 'next/server';
import { gerarLogin, limiteLogin, linkDeEntrada, podeEntrar } from '@/lib/login';
import { codigoEmail, sendEmail } from '@/lib/email';

export const runtime = 'nodejs';

const site = () => process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 200;

/** Manda o código de login pelo Resend (com um botão que já entra). */
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const email = String(b?.email || '').trim().toLowerCase();
  if (!emailOk(email)) return NextResponse.json({ error: 'Confira o seu e-mail.' }, { status: 400 });
  if (!(await podeEntrar(email))) {
    return NextResponse.json({ error: 'Não achamos compra com esse e-mail. Use exatamente o mesmo e-mail que você digitou na compra.' }, { status: 404 });
  }
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || null;
  const limite = await limiteLogin(email, ip);
  if (limite) return NextResponse.json({ error: limite }, { status: 429 });

  const login = await gerarLogin(email);
  if (!login) return NextResponse.json({ error: 'Não deu pra gerar o código agora. Tente de novo.' }, { status: 500 });
  const ok = await sendEmail(email, `Seu código: ${login.codigo}`, codigoEmail({ codigo: login.codigo, link: linkDeEntrada(site(), login.hash, '/sem-tela') }));
  if (!ok) return NextResponse.json({ error: 'Não deu pra enviar o e-mail agora. Tente de novo.' }, { status: 502 });
  return NextResponse.json({ ok: true });
}
