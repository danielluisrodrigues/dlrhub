'use client';
import { useEffect, useState } from 'react';
import { diaPorNumero } from '@/apps/sem-tela/atividades';
import { ESPECIAIS } from '@/apps/sem-tela/especiais';
import { todasAsFotos } from '@/apps/sem-tela/fotos';
import IconeApp from '@/components/IconeApp';

type Pagina = { foto: string; titulo: string; legenda: string; ordem: number };

function legendar(chave: string, foto: string): Pagina | null {
  if (chave.startsWith('esp:')) {
    const [id, i] = [chave.slice(4, chave.lastIndexOf('-')), Number(chave.slice(chave.lastIndexOf('-') + 1))];
    const e = ESPECIAIS.find((x) => x.id === id);
    const a = e?.atividades[i];
    return a ? { foto, titulo: a.titulo, legenda: `${e!.icone} ${e!.nome}`, ordem: 1000 + ESPECIAIS.indexOf(e!) } : null;
  }
  const [n, i] = chave.split('-').map(Number);
  const d = diaPorNumero(n);
  const a = d?.atividades[i];
  return a ? { foto, titulo: a.titulo, legenda: `Dia ${n} · ${d!.tema} ${d!.icone}`, ordem: n * 10 + i } : null;
}

export default function Livrinho({ nomes, voltar }: { nomes: string; voltar: string }) {
  const [paginas, setPaginas] = useState<Pagina[] | null>(null);
  useEffect(() => {
    todasAsFotos()
      .then((f) => setPaginas(Object.entries(f).map(([k, v]) => legendar(k, v)).filter((p): p is Pagina => !!p).sort((a, b) => a.ordem - b.ordem)))
      .catch(() => setPaginas([]));
  }, []);

  return (
    <main className="mx-auto max-w-3xl p-6 font-app text-tinta print:p-0">
      <style>{'@page { size: A4 portrait; margin: 12mm; }'}</style>
      <div className="print:hidden">
        <a href={voltar} className="font-corpo text-roxo">‹ Voltar pro app</a>
        <h1 className="mt-3 mb-1 text-3xl">Livrinho “Nossos 30 dias”</h1>
        <p className="mt-0 font-corpo opacity-80">As fotos do diário viram um livrinho. Salve em PDF (Imprimir → Salvar como PDF) pra guardar ou mandar pros avós. As fotos ficam só neste celular.</p>
        {paginas && paginas.length > 0 && (
          <button onClick={() => window.print()} className="cursor-pointer rounded-2xl border-b-4 border-[#c9a000] bg-sol px-6 py-3 font-app text-lg text-[#3a2a00]">🖨️ Imprimir ou salvar PDF</button>
        )}
      </div>

      {paginas === null ? (
        <p className="mt-8 font-corpo opacity-60">Carregando as fotos…</p>
      ) : paginas.length === 0 ? (
        <div className="mt-8 rounded-3xl bg-white p-8 text-center">
          <p className="m-0 text-5xl">📷</p>
          <p className="mt-3 mb-1 text-xl">Ainda não tem foto no diário</p>
          <p className="m-0 font-corpo opacity-70">Abra uma brincadeira, desça até “Foto pro diário” e tire uma foto. Cada foto vira uma página aqui.</p>
        </div>
      ) : (
        <>
          <section className="mt-6 flex min-h-[60vh] flex-col items-center justify-center rounded-[2rem] bg-roxo p-10 text-center text-white print:mt-0 print:min-h-[250mm] print:break-after-page">
            <p className="m-0 inline-flex items-center gap-1.5 text-sm tracking-wide text-sol"><IconeApp size={18} /> TROCA A TELA</p>
            <p className="mt-4 mb-2 font-titulo text-5xl">Nossos 30 dias</p>
            {nomes && <p className="m-0 text-2xl text-sol">{nomes}</p>}
            <p className="mt-6 mb-0 font-corpo opacity-80">{paginas.length} {paginas.length === 1 ? 'brincadeira' : 'brincadeiras'} pra lembrar</p>
          </section>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 print:grid-cols-2">
            {paginas.map((p, i) => (
              <figure key={i} className="m-0 rounded-3xl bg-white p-3 pb-4 shadow-sm print:break-inside-avoid print:shadow-none">
                <img src={p.foto} alt={p.titulo} className="aspect-[4/5] w-full rounded-2xl object-cover" />
                <figcaption className="mt-3 px-1">
                  <span className="block text-lg leading-tight">{p.titulo}</span>
                  <span className="block font-corpo text-sm opacity-60">{p.legenda}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
