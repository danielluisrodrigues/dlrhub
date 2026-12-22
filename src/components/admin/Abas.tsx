import { brl } from '@/lib/products';
import { diaSP, type DadosAnuncios, type DadosClientes, type DadosFunil, type DadosVendas, type FiltroStatus, type Periodo } from '@/lib/painel';
import { adicionarGasto, apagarGasto } from '@/app/admin/actions';
import { botao, card, diaCurto, input, Kpi, muted, pct, quando, Shell, Status, td, th, Vazio } from './ui';

type Base = { periodo: Periodo; base: string };

/* ---------------- Vendas ---------------- */
const FILTROS: { id: FiltroStatus; nome: string }[] = [
  { id: 'todos', nome: 'Todos' }, { id: 'paid', nome: 'Pagos' }, { id: 'pending', nome: 'Aguardando' }, { id: 'expired', nome: 'Expiraram' },
];

export function AbaVendas({ d, status, periodo, base }: Base & { d: DadosVendas; status: FiltroStatus }) {
  return (
    <Shell aba="vendas" periodo={periodo} base={base} extra={`&s=${status}`}>
      <nav className="flex flex-wrap gap-2" aria-label="Filtrar por status">
        {FILTROS.map((f) => (
          <a key={f.id} href={`${base}?aba=vendas&p=${periodo}&s=${f.id}`} aria-current={f.id === status ? 'page' : undefined}
            className={`rounded-md border px-3 py-1.5 text-sm no-underline ${f.id === status ? 'border-zinc-600 bg-zinc-800 text-zinc-50' : 'border-zinc-800 text-zinc-400 hover:text-zinc-100'}`}>
            {f.nome} <span className="tabular-nums text-zinc-500">{d.contagem[f.id]}</span>
          </a>
        ))}
      </nav>
      <section className={`${card} mt-4 p-5`}>
        {d.pedidos.length === 0 ? <Vazio>Nenhum pedido neste período.</Vazio> : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm whitespace-nowrap">
              <thead><tr className="text-left"><th className={th}>Quando</th><th className={th}>Status</th><th className={th}>Produto</th><th className={`${th} text-right`}>Valor</th><th className={th}>Cliente</th><th className={th}>Origem</th><th className={th}>Campanha</th></tr></thead>
              <tbody>
                {d.pedidos.map((o) => (
                  <tr key={o.id} className="border-t border-zinc-800">
                    <td className={`${td} tabular-nums ${muted}`}>{quando(o.criado)}</td>
                    <td className={td}><Status s={o.status} /></td>
                    <td className={td}>{o.produto}</td>
                    <td className={`${td} text-right tabular-nums`}>{brl(o.valor)}</td>
                    <td className={td}>{o.nome}<span className={muted}> · {o.email}</span></td>
                    <td className={`${td} ${muted}`}>{o.origem}</td>
                    <td className={`${td} ${muted}`}>{o.campanha}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </Shell>
  );
}

/* ---------------- Clientes ---------------- */
export function AbaClientes({ d, periodo, base }: Base & { d: DadosClientes }) {
  const r = d.resumo;
  return (
    <Shell aba="clientes" periodo={periodo} base={base}>
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi titulo="Clientes" valor={String(r.total)} detalhe={`${r.novos} novos no período`} />
        <Kpi titulo="Valor por cliente" valor={brl(r.ltv)} detalhe="tudo que cada um já pagou, em média" />
        <Kpi titulo="Usaram o app na semana" valor={String(r.ativos7d)} detalhe={pct(r.ativos7d, r.total) + ' dos clientes'} />
        <Kpi titulo="Nunca marcaram nada" valor={String(r.nuncaUsou)} detalhe="risco de pedir reembolso" destaque={r.nuncaUsou ? 'ruim' : undefined} />
      </section>
      <section className={`${card} mt-4 p-5`}>
        <h2 className="m-0 text-base font-semibold">Todos os clientes</h2>
        <p className={`mt-1 mb-0 text-sm ${muted}`}>Recompra: {r.recompra}% compraram mais de uma vez.</p>
        {d.clientes.length === 0 ? <Vazio>Ainda não tem cliente.</Vazio> : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-sm whitespace-nowrap">
              <thead><tr className="text-left"><th className={th}>Cliente</th><th className={th}>Desde</th><th className={`${th} text-right`}>Compras</th><th className={`${th} text-right`}>Total pago</th><th className={th}>Tem</th><th className={`${th} text-right`}>Dias feitos</th><th className={th}>Último uso</th></tr></thead>
              <tbody>
                {d.clientes.map((c) => (
                  <tr key={c.email} className="border-t border-zinc-800">
                    <td className={td}>{c.nome}<span className={muted}> · {c.email}</span></td>
                    <td className={`${td} tabular-nums ${muted}`}>{quando(c.primeira)}</td>
                    <td className={`${td} text-right tabular-nums`}>{c.compras}</td>
                    <td className={`${td} text-right tabular-nums`}>{brl(c.total)}</td>
                    <td className={`${td} max-w-64 truncate ${muted}`} title={c.produtos.join(', ')}>{c.produtos.join(', ')}</td>
                    <td className={`${td} text-right tabular-nums`}>{c.diasFeitos}/30</td>
                    <td className={`${td} tabular-nums ${muted}`}>{c.ultimoUso ? quando(c.ultimoUso) : 'nunca'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </Shell>
  );
}

/* ---------------- Anúncios ---------------- */
function TabelaGrupo({ titulo, linhas }: { titulo: string; linhas: DadosAnuncios['campanhas'] }) {
  return (
    <section className={`${card} p-5`}>
      <h2 className="m-0 text-base font-semibold">{titulo}</h2>
      {linhas.length === 0 ? <Vazio>Sem Pix neste período.</Vazio> : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-sm whitespace-nowrap">
            <thead><tr className="text-left"><th className={th}>Nome</th><th className={`${th} text-right`}>Pix</th><th className={`${th} text-right`}>Vendas</th><th className={`${th} text-right`}>Conversão</th><th className={`${th} text-right`}>Faturamento</th></tr></thead>
            <tbody>
              {linhas.map((x) => (
                <tr key={x.nome} className="border-t border-zinc-800">
                  <td className={`${td} max-w-56 truncate`} title={x.nome}>{x.nome}</td>
                  <td className={`${td} text-right tabular-nums`}>{x.pix}</td>
                  <td className={`${td} text-right tabular-nums`}>{x.vendas}</td>
                  <td className={`${td} text-right tabular-nums`}>{pct(x.vendas, x.pix)}</td>
                  <td className={`${td} text-right tabular-nums`}>{brl(x.faturamento)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function AbaAnuncios({ d, periodo, base }: Base & { d: DadosAnuncios }) {
  const r = d.resumo;
  return (
    <Shell aba="anuncios" periodo={periodo} base={base}>
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi titulo="Gasto com anúncios" valor={brl(r.gasto)} detalhe="lançado na mão, abaixo" />
        <Kpi titulo="Vendas da página" valor={String(r.vendas)} detalhe={`${r.pix} Pix gerados`} />
        <Kpi titulo="Custo por venda (CPA)" valor={r.cpa ? brl(r.cpa) : '–'} detalhe="gasto ÷ vendas da página" />
        <Kpi titulo="Pix → pago" valor={pct(r.vendas, r.pix)} detalhe="na página de vendas" />
      </section>
      <p className={`mt-4 mb-0 text-sm ${muted}`}>
        As tabelas usam as UTMs do link do anúncio. No Meta, coloque nos parâmetros de URL:{' '}
        <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-xs text-zinc-200">utm_source=meta&amp;utm_campaign={'{{campaign.name}}'}&amp;utm_content={'{{ad.name}}'}</code>
      </p>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <TabelaGrupo titulo="Por campanha" linhas={d.campanhas} />
        <TabelaGrupo titulo="Por anúncio (criativo)" linhas={d.anuncios} />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <TabelaGrupo titulo="Por origem do tráfego" linhas={d.fontes} />
        <section className={`${card} p-5`}>
          <h2 className="m-0 text-base font-semibold">Gastos</h2>
          <p className={`mt-1 mb-0 text-sm ${muted}`}>Lance o gasto do Meta de cada dia. Depois a gente puxa direto da API do Meta.</p>
          <form action={adicionarGasto} className="mt-4 grid grid-cols-3 gap-2">
            <input name="dia" type="date" required defaultValue={diaSP(new Date())} className={input} aria-label="Dia" />
            <select name="categoria" className={input} aria-label="Categoria" defaultValue="anuncio">
              <option value="anuncio">Anúncio</option>
              <option value="ferramenta">Ferramenta</option>
              <option value="outro">Outro</option>
            </select>
            <input name="valor" required inputMode="decimal" placeholder="35,90" className={input} aria-label="Valor em reais" />
            <input name="descricao" placeholder="Descrição (opcional)" className={`${input} col-span-2`} aria-label="Descrição" />
            <button className={botao}>Lançar</button>
          </form>
          <ul className="m-0 mt-4 max-h-72 overflow-y-auto p-0">
            {d.gastos.length === 0 && <li className={`list-none py-3 text-sm ${muted}`}>Nenhum gasto neste período.</li>}
            {d.gastos.map((g) => (
              <li key={g.id} className="flex list-none items-center gap-3 border-t border-zinc-800 py-2.5 text-sm">
                <span className={`w-12 tabular-nums ${muted}`}>{diaCurto(g.dia)}</span>
                <span className="flex-1 truncate">{g.categoria === 'anuncio' ? 'Anúncio' : g.categoria === 'ferramenta' ? 'Ferramenta' : 'Outro'}{g.descricao ? <span className={muted}> · {g.descricao}</span> : null}</span>
                <span className="tabular-nums">{brl(g.valor_cents)}</span>
                <form action={apagarGasto}>
                  <input type="hidden" name="id" value={g.id} />
                  <button className="cursor-pointer rounded-md border-0 bg-transparent px-2 py-1 text-xs text-zinc-500 hover:bg-zinc-900 hover:text-rose-400" aria-label="Apagar gasto">Apagar</button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Shell>
  );
}

/* ---------------- Funil ---------------- */
function Degrau({ titulo, linha, detalhe, valor, de, total }: { titulo: string; linha: string; detalhe: string; valor: number; de: number; total?: number }) {
  return (
    <div className="border-t border-zinc-800 py-4 first:border-t-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="m-0 font-medium">{titulo}</p>
        <p className="m-0 text-sm tabular-nums">{linha}</p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-900">
        <span className="block h-full rounded-full bg-violet-500" style={{ width: `${de ? Math.min(100, (valor / de) * 100) : 0}%` }} />
      </div>
      <p className={`mt-1.5 mb-0 text-xs ${muted}`}>{detalhe}{total !== undefined ? ` · ${brl(total)}` : ''}</p>
    </div>
  );
}

export function AbaFunil({ d, periodo, base }: Base & { d: DadosFunil }) {
  const c = d.checkout;
  const ticket = d.compradores ? Math.round(d.total / d.compradores) : 0;
  return (
    <Shell aba="funil" periodo={periodo} base={base}>
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi titulo="Compradores" valor={String(d.compradores)} detalhe="pela página de vendas" />
        <Kpi titulo="Ticket médio do funil" valor={brl(ticket)} detalhe="tudo ÷ compradores" />
        <Kpi titulo="Faturamento do funil" valor={brl(d.total)} detalhe="entrada + extras + ofertas" />
        <Kpi titulo="Vem depois da entrada" valor={pct(d.total - c.faturamento, d.total)} detalhe="do faturamento é bump, ofertas e app" />
      </section>
      <section className={`${card} mt-4 p-5`}>
        <h2 className="m-0 text-base font-semibold">Passo a passo</h2>
        <p className={`mt-1 mb-2 text-sm ${muted}`}>Quantos chegam em cada etapa e quantos compram.</p>
        <Degrau titulo="1. Checkout da página" linha={`${c.pagos} de ${c.pix} Pix pagos (${pct(c.pagos, c.pix)})`} valor={c.pagos} de={c.pix} detalhe="Pix gerado → pago" total={c.faturamento} />
        <Degrau titulo="2. Order bump" linha={`${c.bump} de ${c.pagos} (${pct(c.bump, c.pagos)})`} valor={c.bump} de={c.pagos} detalhe="marcaram um kit no checkout" />
        <Degrau titulo="3. Upsell (combo dos extras)" linha={`${d.upsell.compras} de ${d.upsell.ofertadas} (${pct(d.upsell.compras, d.upsell.ofertadas)})`} valor={d.upsell.compras} de={d.upsell.ofertadas} detalhe={`${d.upsell.pix} geraram Pix`} total={d.upsell.faturamento} />
        <Degrau titulo="4. Downsell" linha={`${d.downsell.compras} de ${d.downsell.ofertadas} (${pct(d.downsell.compras, d.downsell.ofertadas)})`} valor={d.downsell.compras} de={d.downsell.ofertadas} detalhe={`${d.downsell.pix} geraram Pix`} total={d.downsell.faturamento} />
        <Degrau titulo="5. Roleta no app" linha={`${d.roleta.compras} compras de ${d.roleta.ofertadas} níveis abertos`} valor={d.roleta.compras} de={d.roleta.ofertadas} detalhe={`${d.roleta.pix} geraram Pix`} total={d.roleta.faturamento} />
        <Degrau titulo="6. Aba Extras do app" linha={`${d.app.compras} de ${d.app.pix} Pix pagos`} valor={d.app.compras} de={d.app.pix} detalhe="compra direto, preço cheio" total={d.app.faturamento} />
      </section>
    </Shell>
  );
}
