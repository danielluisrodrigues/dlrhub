import { redirect } from 'next/navigation';
import { currentEmail, supabaseAdmin } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function Membros() {
  const email = await currentEmail();
  if (!email) redirect('/entrar');
  const { data } = await supabaseAdmin()
    .from('entitlements')
    .select('product:products(id, name, slug, file_path)')
    .eq('email', email)
    .order('created_at', { ascending: false });
  const items = (data || []).map((d) => d.product as unknown as { id: string; name: string; slug: string; file_path: string | null }).filter(Boolean);
  // Quem só tem o app vai direto pra ele.
  if (items.some((p) => p.slug === '30-dias-sem-tela') && items.every((p) => p.slug === '30-dias-sem-tela' || !p.file_path)) redirect('/sem-tela');
  return (
    <main className="wrap">
      <h1>Meus materiais</h1>
      <p className="muted">Entrou como {email}</p>
      {items.length === 0 && <p>Nenhum material neste e-mail ainda. Se você acabou de pagar, espere um minuto e atualize.</p>}
      {items.map((p) => (
        <div className="card" key={p.id}>
          <b>{p.name}</b>
          <div style={{ marginTop: 10 }}>
            {p.slug === '30-dias-sem-tela' ? (
              <a className="btn" href="/sem-tela">Abrir o app</a>
            ) : p.file_path ? (
              <a className="btn" href={`/api/download/${p.id}`}>Baixar</a>
            ) : (
              <span className="muted">Disponível dentro do app</span>
            )}
          </div>
        </div>
      ))}
    </main>
  );
}
