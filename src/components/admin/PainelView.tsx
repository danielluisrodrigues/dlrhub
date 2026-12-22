import { brl } from '@/lib/products';
import { type dadosDoPainel, type Periodo } from '@/lib/painel';
import { card, diaCurto, Kpi, muted, Shell } from './ui';
import { pages } from '@/products/registry';

export type DadosPainel = Awaited<ReturnType<typeof dadosDoPainel>>;

export default function PainelView({ d, periodo, taxa, base }: { d: DadosPainel; periodo: Periodo; taxa: boolean; base: string }) {
  const r = d.resumo;
  const maxDia = Math.max(1, ...d.serie.map((s) => Math.max(s.faturamento, s.anuncios)));
  const efiTotal = d.efi.ativo && d.efi.recebidos ? d.efi.recebidos.reduce((s, x) => s + x.valorCents, 0) : null;

  return (
    <Shell aba="geral" periodo={periodo} base={base}>
        {/* Números principais */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Kpi titulo="Faturamento" valor={brl(r.faturamento)} detalhe={`${r.vendas} ${r.vendas === 1 ? 'venda' : 'vendas'} · ticket ${brl(r.ticket)}`} />
          <Kpi titulo="Lucro" valor={brl(r.lucro)} destaque={r.lucro > 0 ? 'bom' : r.lucro < 0 ? 'ruim' : undefined} detalhe="faturamento − taxas − gastos" />
          <Kpi titulo="Gasto com anúncios" valor={brl(r.anuncios)} detalhe={r.cpa ? `CPA ${brl(r.cpa)}` : 'lance na aba Anúncios'} />
          <Kpi titulo="ROAS" valor={r.roas ? `${r.roas.toFixed(2).replace('.', ',')}x` : '–'} destaque={r.roas ? (r.roas >= 1 ? 'bom' : 'ruim') : undefined} detalhe="faturamento ÷ anúncios" />
          <Kpi titulo="Pix gerado → pago" valor={`${r.conversaoPix}%`} detalhe={`${r.pixGerados} Pix gerados`} />
          <Kpi titulo="Order bump" valor={`${r.bump}%`} detalhe="das vendas levaram extra" />
          <Kpi titulo="Taxas Efí" valor={brl(r.taxas)} detalhe={taxa ? 'pela taxa configurada' : 'configure EFI_TAXA_PERCENT'} />
          <Kpi titulo="Outros gastos" valor={brl(r.outros)} detalhe="ferramentas e outros" />
        </section>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          {/* Gráfico por dia */}
          <section className={`${card} p-5`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="m-0 text-base font-semibold">Por dia</h2>
              <div className={`flex gap-4 text-xs ${muted}`}>
                <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-zinc-100" />Faturamento</span>
                <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-violet-500" />Anúncios</span>
              </div>
            </div>
            <div className="mt-6 flex h-48 items-end gap-1.5 border-b border-zinc-800">
              {d.serie.map((s) => (
                <div key={s.dia} className="group relative flex h-full flex-1 items-end justify-center gap-0.5" title={`${diaCurto(s.dia)}: ${brl(s.faturamento)} em ${s.vendas} vendas · anúncios ${brl(s.anuncios)}`}>
                  <span className="w-full max-w-4 rounded-t-sm bg-zinc-100" style={{ height: `${(s.faturamento / maxDia) * 100}%` }} />
                  <span className="w-full max-w-4 rounded-t-sm bg-violet-500" style={{ height: `${(s.anuncios / maxDia) * 100}%` }} />
                </div>
              ))}
            </div>
            <div className={`mt-2 flex justify-between text-xs tabular-nums ${muted}`}>
              <span>{diaCurto(d.serie[0]?.dia ?? '')}</span>
              <span>{diaCurto(d.serie.at(-1)?.dia ?? '')}</span>
            </div>
          </section>

          {/* Efí */}
          <section className={`${card} p-5`}>
            <h2 className="m-0 text-base font-semibold">Conta Efí</h2>
            {!d.efi.ativo ? (
              <p className={`mt-3 mb-0 text-sm ${muted}`}>A Efí não está ligada (PIX_PROVIDER não é "efi").</p>
            ) : (
              <dl className="m-0 mt-4 space-y-4">
                <div>
                  <dt className={`text-sm ${muted}`}>Saldo agora</dt>
                  <dd className="m-0 text-2xl font-semibold tabular-nums">{d.efi.saldo === null ? '–' : brl(d.efi.saldo)}</dd>
                </div>
                <div>
                  <dt className={`text-sm ${muted}`}>Pix recebidos no período</dt>
                  <dd className="m-0 text-lg font-semibold tabular-nums">
                    {efiTotal === null ? '–' : `${brl(efiTotal)} · ${d.efi.recebidos!.length} Pix`}
                  </dd>
                </div>
                {efiTotal !== null && efiTotal !== r.faturamento && (
                  <p className="m-0 rounded-md border border-amber-900 bg-amber-950/60 p-3 text-xs text-amber-200">
                    A Efí recebeu {brl(efiTotal)} e o hub registrou {brl(r.faturamento)}. A diferença pode ser Pix que caiu fora do hub, ou venda ainda não confirmada.
                  </p>
                )}
                {d.efi.erro && <p className="m-0 text-xs text-rose-400">{d.efi.erro}</p>}
              </dl>
            )}
          </section>
        </div>

        <div className="mt-4 grid gap-4">
          {/* Produtos */}
          <section className={`${card} p-5`}>
            <h2 className="m-0 text-base font-semibold">Por produto</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead><tr className={`text-left ${muted}`}><th className="py-2 font-medium">Produto</th><th className="py-2 text-right font-medium">Vendas</th><th className="py-2 text-right font-medium">Faturamento</th><th className="py-2 text-right font-medium">Bump</th></tr></thead>
                <tbody>
                  {d.porProduto.map((x) => (
                    <tr key={x.id} className="border-t border-zinc-800">
                      <td className="py-2.5 pr-3">{x.slug in pages ? <a href={`/p/${x.slug}`} className="text-zinc-50 no-underline hover:underline">{x.nome}</a> : x.nome}{!x.ativo && <span className={`ml-2 text-xs ${muted}`}>pausado</span>}</td>
                      <td className="py-2.5 text-right tabular-nums">{x.vendas}</td>
                      <td className="py-2.5 text-right tabular-nums">{brl(x.faturamento)}</td>
                      <td className="py-2.5 text-right tabular-nums">{x.vendas ? `${x.bump}%` : '–'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

        </div>

    </Shell>
  );
}
