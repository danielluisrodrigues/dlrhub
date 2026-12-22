import 'server-only';
import { isAdmin, supabaseAdmin } from './supabase/server';

/**
 * Gera o código de 6 dígitos e o link de login de um e-mail, sem o Supabase mandar e-mail nenhum.
 * Quem envia é a gente, pelo Resend. Cria a conta se ainda não existir (quem comprou e nunca entrou).
 */
export async function gerarLogin(email: string): Promise<{ codigo: string; hash: string } | null> {
  const db = supabaseAdmin();
  let r = await db.auth.admin.generateLink({ type: 'magiclink', email });
  if (r.error) {
    await db.auth.admin.createUser({ email, email_confirm: true });
    r = await db.auth.admin.generateLink({ type: 'magiclink', email });
  }
  if (r.error || !r.data.properties) {
    console.error('[login] não gerou o link', r.error?.message);
    return null;
  }
  return { codigo: r.data.properties.email_otp, hash: r.data.properties.hashed_token };
}

/** Link que já entra no app quando tocado (vale o mesmo tempo do código). */
export const linkDeEntrada = (site: string, hash: string, ir = '/membros') =>
  `${site}/auth/callback?token_hash=${encodeURIComponent(hash)}&type=magiclink&ir=${encodeURIComponent(ir)}`;

/** Só manda código pra quem tem alguma compra (ou é admin). Evita usar a rota pra mandar e-mail pra qualquer um. */
export async function podeEntrar(email: string) {
  if (isAdmin(email)) return true;
  const { count } = await supabaseAdmin().from('entitlements').select('id', { count: 'exact', head: true }).eq('email', email);
  return (count ?? 0) > 0;
}

/** Limite: 1 código por minuto e 6 por hora por e-mail; 20 por hora por aparelho/rede. */
export async function limiteLogin(email: string, ip: string | null): Promise<string | null> {
  const db = supabaseAdmin();
  const hora = new Date(Date.now() - 3600_000).toISOString();
  const minuto = new Date(Date.now() - 60_000).toISOString();
  const [porEmail, ultimo, porIp] = await Promise.all([
    db.from('login_pedidos').select('id', { count: 'exact', head: true }).eq('email', email).gte('created_at', hora),
    db.from('login_pedidos').select('id', { count: 'exact', head: true }).eq('email', email).gte('created_at', minuto),
    ip ? db.from('login_pedidos').select('id', { count: 'exact', head: true }).eq('ip', ip).gte('created_at', hora) : Promise.resolve({ count: 0 }),
  ]);
  if ((ultimo.count ?? 0) > 0) return 'Espere um minutinho antes de pedir outro código.';
  if ((porEmail.count ?? 0) >= 6 || (porIp.count ?? 0) >= 20) return 'Muitos códigos pedidos. Tente de novo daqui a pouco.';
  await db.from('login_pedidos').insert({ email, ip });
  return null;
}
