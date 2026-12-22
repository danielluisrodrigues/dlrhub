'use client';
import { useEffect, useState } from 'react';
import type { Crianca } from '@/apps/sem-tela/familia';
import { todasAsFotos } from '@/apps/sem-tela/fotos';
import { TOTAL_DIAS } from '@/apps/sem-tela/atividades';
import IconeApp from '@/components/IconeApp';

export default function Certificado({ criancas, completos, brincadeiras, voltar }: { criancas: Crianca[]; completos: number; brincadeiras: number; voltar: string }) {
  const [quem, setQuem] = useState(criancas[0]?.nome ?? '');
  const [fotos, setFotos] = useState<string[]>([]);
  const [foto, setFoto] = useState<string | null>(null);
  useEffect(() => {
    todasAsFotos().then((f) => {
      const l = Object.values(f);
      setFotos(l);
      setFoto(l[l.length - 1] ?? null);
    }).catch(() => {});
  }, []);

  const final = completos >= TOTAL_DIAS;
  const hoje = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

  if (completos === 0) {
    return (
      <main className="mx-auto max-w-md p-6 text-center font-app text-tinta">
        <p className="text-6xl">🔒</p>
        <h1 className="text-2xl">O certificado libera no primeiro dia completo</h1>
        <p className="font-corpo opacity-80">Façam as 3 brincadeiras de um dia e voltem aqui.</p>
        <a href={voltar} className="font-corpo text-roxo">‹ Voltar pro app</a>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl p-6 font-app text-tinta print:p-0">
      <style>{'@page { size: A4 landscape; margin: 10mm; }'}</style>
      <div className="print:hidden">
        <a href={voltar} className="font-corpo text-roxo">‹ Voltar pro app</a>
        <h1 className="mt-3 mb-1 text-3xl">Certificado</h1>
        <p className="mt-0 font-corpo opacity-80">Imprima ou salve em PDF (Imprimir → Salvar como PDF) e mande no grupo da família.</p>
        <div className="my-4 flex flex-wrap gap-4 font-corpo">
          {criancas.length > 1 && (
            <label className="flex items-center gap-2">Pra quem:
              <select value={quem} onChange={(e) => setQuem(e.target.value)} className="rounded-xl border-2 border-areia bg-white px-3 py-2">
                {criancas.map((c) => <option key={c.nome}>{c.nome}</option>)}
              </select>
            </label>
          )}
          {criancas.length === 0 && (
            <label className="flex items-center gap-2">Nome:
              <input value={quem} onChange={(e) => setQuem(e.target.value)} maxLength={24} className="rounded-xl border-2 border-areia bg-white px-3 py-2" />
            </label>
          )}
        </div>
        {fotos.length > 0 && (
          <div className="mb-4">
            <p className="mb-2 font-corpo text-sm">Escolha a foto (do diário):</p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              <button onClick={() => setFoto(null)} className={`h-16 w-16 shrink-0 cursor-pointer rounded-xl border-2 bg-white text-xs ${foto === null ? 'border-roxo' : 'border-areia'}`}>sem foto</button>
              {fotos.map((f, i) => (
                <button key={i} onClick={() => setFoto(f)} className={`h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 p-0 ${foto === f ? 'border-roxo' : 'border-transparent'}`}>
                  <img src={f} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        )}
        <button onClick={() => window.print()} className="mb-6 cursor-pointer rounded-2xl border-b-4 border-[#c9a000] bg-sol px-6 py-3 font-app text-lg text-[#3a2a00]">🖨️ Imprimir ou salvar PDF</button>
      </div>

      <div className="relative overflow-hidden rounded-[2rem] border-[6px] border-roxo bg-white p-6 text-center sm:p-8 print:break-inside-avoid">
        <div className="absolute inset-3 rounded-[1.5rem] border-2 border-dashed border-sol" aria-hidden="true" />
        <div className="relative">
          <p className="m-0 inline-flex items-center gap-1.5 text-sm tracking-wide text-roxo"><IconeApp size={18} /> TROCA A TELA</p>
          <p className="mt-2 mb-0 font-titulo text-3xl sm:text-4xl">Certificado de {final ? 'Campeã(o) das Brincadeiras' : 'Brincadeira'}</p>
          <div className="my-5 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6 print:flex-row print:gap-6">
            {foto && <img src={foto} alt="" className="h-36 w-36 rotate-[-4deg] rounded-2xl border-4 border-white object-cover shadow-lg" />}
            <div>
              <p className="m-0 font-corpo text-lg opacity-70">Este certificado é de</p>
              <p className="m-0 text-5xl text-roxo">{quem || '________'}</p>
            </div>
          </div>
          <p className="mx-auto mt-0 max-w-xl font-corpo text-xl leading-relaxed">
            {final
              ? `que completou os ${TOTAL_DIAS} dias do Troca a Tela, com ${brincadeiras} brincadeiras longe da tela!`
              : `que já completou ${completos} ${completos === 1 ? 'dia' : 'dias'} do Troca a Tela, com ${brincadeiras} brincadeiras longe da tela!`}
          </p>
          <p className="mb-0 text-5xl">🏆 ⭐ 🎉</p>
          <div className="mt-6 flex items-end justify-between font-corpo text-sm">
            <span>{hoje}</span>
            <span className="border-t-2 border-tinta/40 px-6 pt-1">Assinatura de quem brincou junto</span>
          </div>
        </div>
      </div>
    </main>
  );
}
