import type { Metadata } from 'next';
import { carregarConta } from '@/apps/sem-tela/server';
import { diaPorNumero, TOTAL_DIAS } from '@/apps/sem-tela/atividades';
import { juntarNomes } from '@/apps/sem-tela/familia';
import Imprimir from '../cartoes/Imprimir';
import IconeApp from '@/components/IconeApp';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Cartela da geladeira · Troca a Tela' };

/** Cartela dos 30 dias pra pendurar na geladeira. */
export default async function Cartela({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const { demo } = await searchParams;
  const { criancas } = await carregarConta(demo === '1');
  const nomes = juntarNomes(criancas);
  return (
    <main className="mx-auto max-w-3xl p-6 font-app text-tinta print:p-0">
      <style>{'@page { size: A4 portrait; margin: 12mm; }'}</style>
      <div className="print:hidden">
        <a href={demo ? '/sem-tela/demo' : '/sem-tela'} className="font-corpo text-roxo">‹ Voltar pro app</a>
        <h1 className="mt-3 mb-1 text-3xl">Cartela da geladeira</h1>
        <p className="mt-0 font-corpo opacity-80">Imprima, prenda na geladeira com um ímã e, a cada dia completo, a criança cola um adesivo ou faz um desenho no quadradinho. Sem impressora? Copie num papel: são 30 quadrados.</p>
        <Imprimir />
      </div>
      <div className="mt-6 rounded-3xl border-4 border-roxo bg-white p-5 print:mt-0">
        <p className="m-0 flex items-center justify-center gap-1.5 text-sm text-roxo"><IconeApp size={18} /> Troca a Tela</p>
        <h2 className="mt-1 mb-1 text-center text-3xl">{nomes ? `Os 30 dias de ${nomes}` : 'Os nossos 30 dias'}</h2>
        <p className="mt-0 mb-4 text-center font-corpo text-sm opacity-70">Cada dia completo ganha um adesivo!</p>
        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: TOTAL_DIAS }, (_, i) => i + 1).map((n) => {
            const d = diaPorNumero(n);
            return (
              <div key={n} className="flex aspect-square flex-col items-center justify-between rounded-2xl border-2 border-dashed border-tinta/30 p-1.5">
                <span className="self-start text-xs opacity-60">{n}</span>
                <span className="text-2xl leading-none opacity-30">{d?.icone}</span>
                <span className="w-full truncate text-center text-[10px] opacity-60">{d?.tema}</span>
              </div>
            );
          })}
        </div>
        <p className="mt-4 mb-0 text-center text-lg">🎉 No dia 30: festa e certificado!</p>
      </div>
    </main>
  );
}
