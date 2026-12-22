import { NextResponse, type NextRequest } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { supabaseAuth } from '@/lib/supabase/server';

/** Quando a cliente toca no link do e-mail em vez de digitar o código. */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const tokenHash = url.searchParams.get('token_hash');
  const type = (url.searchParams.get('type') || 'email') as EmailOtpType;
  const sb = await supabaseAuth();

  let ok = false;
  if (code) ok = !(await sb.auth.exchangeCodeForSession(code)).error;
  else if (tokenHash) ok = !(await sb.auth.verifyOtp({ token_hash: tokenHash, type })).error;

  // Pra onde ir depois: só caminho interno (nunca outro site).
  const ir = url.searchParams.get('ir') || '';
  const destino = /^\/[a-z0-9\-/]*$/i.test(ir) && !ir.startsWith('//') ? ir : '/membros';
  return NextResponse.redirect(new URL(ok ? destino : '/entrar?erro=link', url.origin));
}
