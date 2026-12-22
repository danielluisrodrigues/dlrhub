'use client';
import { useEffect, useState } from 'react';
import { BENEFICIOS } from '@/apps/sem-tela/beneficios';
import OfertaPix, { tempoRestante, useAgora, type OfertaView } from './OfertaPix';

const brl = (c: number) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const TITULO: Record<string, string> = {
  'sem-tela-extra-sono': 'Quer que a hora de dormir também fique mais leve?',
  'troca-kit-socorro': 'Leve também o Kit Socorro 5 Minutos',
  'troca-kit-rotina': 'Leve também o Kit Rotina Visual',
};

/** Logo depois do Pix pago: oferece o upsell e, se a pessoa recusar, o downsell. */
/** Ofertas falsas pra prévia (mesmos preços da vida real). */
function demoOferta(etapa: 'upsell' | 'downsell') {
  const fim = new Date(Date.now() + 30 * 60_000).toISOString();
  return etapa === 'upsell'
    ? { etapa, oferta: { id: 'demo-up', slug: 'sem-tela-extra-sono', nome: '3 extras', precoCents: 1990, deCents: 2970, expiresAt: fim, itens: ['Rotina do Sono Tranquilo', 'Kit Rotina Visual e Combinados da Tela', 'Kit Socorro 5 Minutos'] }, name: 'Mãe Exemplo', email: 'mae@exemplo.com' }
    : { etapa, oferta: { id: 'demo-down', slug: 'sem-tela-extra-sono', nome: 'Rotina do Sono Tranquilo', precoCents: 990, deCents: 1490, expiresAt: fim }, name: 'Mãe Exemplo', email: 'mae@exemplo.com' };
}

/** onFim: avisa quando não há mais oferta na tela (comprou, recusou, expirou ou não tinha). */
export default function PosCompra({ orderId, demo = false, onFim }: { orderId: string; demo?: boolean; onFim?: () => void }) {
  const [dados, setDados] = useState<{ etapa: string; oferta: OfertaView | null; name: string; email: string } | null>(null);
  const [fim, setFim] = useState(false);
  const agora = useAgora();

  async function carregar(etapa: 'upsell' | 'downsell') {
    if (demo) { setDados(demoOferta(etapa)); return; }
    const r = await fetch('/api/ofertas/pos-compra', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId, etapa }), signal: AbortSignal.timeout(8000) })
      .then((x) => x.json()).catch(() => null);
    if (!r?.oferta) { setFim(true); return; }
    setDados(r);
  }
  useEffect(() => { carregar('upsell'); }, [orderId]); // eslint-disable-line react-hooks/exhaustive-deps

  const acabou = fim || (!!dados?.oferta && tempoRestante(dados.oferta.expiresAt, agora).acabou);
  useEffect(() => { if (acabou) onFim?.(); }, [acabou]); // eslint-disable-line react-hooks/exhaustive-deps

  if (acabou || !dados?.oferta) return null;
  const o = dados.oferta;
  const t = tempoRestante(o.expiresAt, agora);
  const info = BENEFICIOS[o.slug];
  const combo = (o.itens?.length ?? 0) > 1;
  const desconto = Math.round((1 - o.precoCents / o.deCents) * 100);

  return (
    <div className="mt-5 rounded-3xl border-2 border-dashed border-roxo bg-white p-5 text-left">
      <p className="m-0 text-xs font-bold tracking-wide text-roxo uppercase">{dados.etapa === 'upsell' ? 'Só pra quem acabou de comprar' : 'Última oferta desta tela'}</p>
      <h3 className="mt-1 mb-2 font-app text-2xl leading-tight font-medium">{combo ? `Leve os ${o.itens!.length} extras do app de uma vez` : TITULO[o.slug] ?? o.nome}</h3>
      {combo && <ul className="m-0 space-y-2 p-0">{o.itens!.map((i) => <li key={i} className="flex list-none gap-2 text-[15px] font-bold leading-snug"><span className="text-agua">✓</span>{i}</li>)}</ul>}
      {!combo && info && <ul className="m-0 space-y-2 p-0">{info.itens.map((i) => <li key={i} className="flex list-none gap-2 text-[15px] font-bold leading-snug"><span className="text-agua">✓</span>{i}</li>)}</ul>}
      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-sm text-tinta/60">No app {combo ? 'somam' : 'custa'} <s>{brl(o.deCents)}</s></span>
        <span className="font-app text-3xl text-roxo">{brl(o.precoCents)}</span>
        <span className="rounded-full bg-sol px-2 py-0.5 text-xs font-bold text-[#3a2a00]">-{desconto}%</span>
      </div>
      <p className="mt-1 mb-3 text-xs text-tinta/60">Esse preço vale só aqui, por mais {t.texto}. Depois, volta pro preço do app.</p>
      <OfertaPix oferta={o} name={dados.name} email={dados.email} demo={demo} label={`Sim, quero por ${brl(o.precoCents)}`} onPago={() => setTimeout(() => setFim(true), 2500)} />
      <button className="mt-3 w-full cursor-pointer border-0 bg-transparent p-1 text-sm text-tinta/60 underline"
        onClick={() => (dados.etapa === 'upsell' ? (setDados(null), carregar('downsell')) : setFim(true))}>
        Não, obrigada
      </button>
    </div>
  );
}
