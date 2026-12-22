import { Geist } from 'next/font/google';
import { ABAS, PERIODOS, type Aba, type Periodo } from '@/lib/painel';

export const geist = Geist({ subsets: ['latin'], display: 'swap' });

export const card = 'rounded-xl border border-zinc-800 bg-zinc-950';
export const muted = 'text-zinc-400';
export const input = 'h-9 w-full min-w-0 rounded-md border border-zinc-800 bg-transparent px-3 text-sm text-zinc-50 outline-none placeholder:text-zinc-500 focus-visible:border-zinc-500 focus-visible:ring-2 focus-visible:ring-zinc-700';
export const botao = 'inline-flex h-9 cursor-pointer items-center justify-center rounded-md bg-zinc-50 px-4 text-sm font-medium text-zinc-900 transition hover:bg-zinc-200';
export const th = `py-2 pr-4 font-medium ${muted}`;
export const td = 'py-2.5 pr-4';

export const quando = (iso: string) => new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
export const diaCurto = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
export const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : '–');

export function Kpi({ titulo, valor, detalhe, destaque }: { titulo: string; valor: string; detalhe?: string; destaque?: 'bom' | 'ruim' }) {
  return (
    <div className={`${card} p-5`}>
      <p className={`m-0 text-sm font-medium ${muted}`}>{titulo}</p>
      <p className={`mt-2 mb-0 text-2xl font-semibold tracking-tight tabular-nums ${destaque === 'bom' ? 'text-emerald-400' : destaque === 'ruim' ? 'text-rose-400' : 'text-zinc-50'}`}>{valor}</p>
      {detalhe && <p className={`mt-1 mb-0 text-xs ${muted}`}>{detalhe}</p>}
    </div>
  );
}

export function Status({ s }: { s: string }) {
  const m: Record<string, [string, string]> = {
    paid: ['pago', 'border-emerald-900 bg-emerald-950 text-emerald-300'],
    pending: ['aguardando', 'border-zinc-800 bg-zinc-900 text-zinc-300'],
    expired: ['expirou', 'border-zinc-800 bg-transparent text-zinc-500'],
  };
  const [t, c] = m[s] ?? [s, 'border-zinc-800 text-zinc-400'];
  return <span className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${c}`}>{t}</span>;
}

export function Vazio({ children }: { children: React.ReactNode }) {
  return <p className={`m-0 py-6 text-center text-sm ${muted}`}>{children}</p>;
}

/** Moldura do painel: título, abas e período. */
export function Shell({ aba, periodo, base, extra = '', children }: { aba: Aba; periodo: Periodo; base: string; extra?: string; children: React.ReactNode }) {
  const link = (a: Aba, p: Periodo) => `${base}?aba=${a}&p=${p}${a === aba ? extra : ''}`;
  return (
    <main className={`${geist.className} min-h-screen bg-[#09090b] text-zinc-50 antialiased [color-scheme:dark]`}>
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="m-0 text-2xl font-semibold tracking-tight">Painel</h1>
            <p className={`mt-1 mb-0 text-sm ${muted}`}>Vendas do hub, Pix da Efí e gastos. Horário de Brasília.</p>
          </div>
          <nav className="inline-flex rounded-lg border border-zinc-800 bg-zinc-950 p-1" aria-label="Período">
            {PERIODOS.map((x) => (
              <a key={x.id} href={link(aba, x.id)} aria-current={x.id === periodo ? 'page' : undefined}
                className={`rounded-md px-3 py-1.5 text-sm no-underline transition ${x.id === periodo ? 'bg-zinc-800 font-medium text-zinc-50' : 'text-zinc-400 hover:text-zinc-100'}`}>
                {x.nome}
              </a>
            ))}
          </nav>
        </div>
        <nav className="mt-6 flex gap-1 overflow-x-auto overflow-y-hidden border-b border-zinc-800" aria-label="Seções do painel">
          {ABAS.map((x) => (
            <a key={x.id} href={link(x.id, periodo)} aria-current={x.id === aba ? 'page' : undefined}
              className={`-mb-px shrink-0 border-b-2 px-3 py-2.5 text-sm no-underline transition ${x.id === aba ? 'border-zinc-50 font-medium text-zinc-50' : 'border-transparent text-zinc-400 hover:text-zinc-100'}`}>
              {x.nome}
            </a>
          ))}
        </nav>
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}
