import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { currentEmail, supabaseAdmin } from '@/lib/supabase/server';
import { CARTOES, KIT_ROTINA } from '@/apps/sem-tela/extras';
import Imprimir from './Imprimir';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Cartões da rotina · Troca a Tela' };

/** Cartões da rotina visual (Kit Rotina). Imprimir é opcional: a mãe também pode copiar à mão. */
export default async function Cartoes() {
  const email = await currentEmail();
  if (!email) redirect('/entrar');
  const { data } = await supabaseAdmin()
    .from('entitlements')
    .select('id, product:products!inner(slug)')
    .eq('email', email)
    .eq('product.slug', KIT_ROTINA)
    .maybeSingle();
  if (!data) redirect('/sem-tela');

  return (
    <main className="mx-auto max-w-3xl p-6 font-app text-tinta">
      <div className="print:hidden">
        <h1 className="m-0 text-3xl">Cartões da rotina</h1>
        <p className="font-corpo opacity-80">Imprima em folha comum ou copie à mão num papelão. Recorte na linha tracejada, cole na parede na ordem do dia e use um prendedor pra marcar &quot;agora&quot;.</p>
        <Imprimir />
      </div>
      <div className="mt-6 grid grid-cols-3 gap-3">
        {CARTOES.map(([emoji, nome]) => (
          <div key={nome} className="flex aspect-square flex-col items-center justify-center rounded-2xl border-2 border-dashed border-tinta/40 bg-white">
            <span className="text-6xl leading-none">{emoji}</span>
            <span className="mt-3 text-xl">{nome}</span>
          </div>
        ))}
      </div>
      <div className="mt-6 rounded-2xl border-2 border-dashed border-tinta/40 bg-white p-5">
        <p className="m-0 text-2xl">🤝 Nossos combinados da tela</p>
        <ol className="mb-0 font-corpo text-lg leading-relaxed">
          <li>A tela tem hora certa, marcada na rotina.</li>
          <li>Na mesa, ninguém usa tela.</li>
          <li>Antes de dormir, brincadeira de acalmar.</li>
          <li>Faltando 5 minutos, a gente avisa.</li>
          <li>Quem desliga é você.</li>
          <li>Depois da tela, a brincadeira que a gente escolheu.</li>
        </ol>
        <p className="mt-4 mb-0 font-corpo">Assinaturas: ______________________________</p>
      </div>
    </main>
  );
}
