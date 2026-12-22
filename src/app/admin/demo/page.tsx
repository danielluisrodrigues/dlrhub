import { notFound } from 'next/navigation';
import PainelView, { type DadosPainel } from '@/components/admin/PainelView';
import { ABAS, PERIODOS, type Aba, type DadosAnuncios, type DadosClientes, type DadosFunil, type DadosVendas, type FiltroStatus, type Periodo } from '@/lib/painel';
import { AbaAnuncios, AbaClientes, AbaFunil, AbaVendas } from '@/components/admin/Abas';

/** Prévia do painel com dados INVENTADOS, só pra ver o visual. Não existe em produção. */
export default async function PainelDemo({ searchParams }: { searchParams: Promise<{ p?: string; aba?: string; s?: string }> }) {
  if (process.env.NODE_ENV === 'production') notFound();
  const { p, aba: a, s } = await searchParams;
  const aba: Aba = ABAS.find((x) => x.id === a)?.id ?? 'geral';
  const periodo: Periodo = PERIODOS.find((x) => x.id === p)?.id ?? '7d';

  const hoje = new Date();
  const dia = (n: number) => new Date(hoje.getTime() - n * 864e5).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
  const vendas = [9, 14, 11, 19, 23, 17, 26];
  const gasto = [6000, 9000, 8000, 11000, 12000, 10000, 14000];
  const serie = vendas.map((v, i) => ({ dia: dia(6 - i), vendas: v, faturamento: v * 1290, anuncios: gasto[i] }));
  const fat = serie.reduce((s, x) => s + x.faturamento, 0);
  const anuncios = gasto.reduce((s, x) => s + x, 0);
  const nv = vendas.reduce((s, x) => s + x, 0);
  const taxas = Math.round(fat * 0.0119);

  const d = {
    inicio: new Date(),
    resumo: {
      faturamento: fat, taxas, anuncios, outros: 4990, lucro: fat - taxas - anuncios - 4990, vendas: nv, ticket: Math.round(fat / nv),
      roas: fat / anuncios, cpa: Math.round(anuncios / nv), conversaoPix: 41, pixGerados: 289, bump: 37,
    },
    serie,
    porProduto: [
      { id: '1', nome: 'Troca a Tela', slug: '30-dias-sem-tela', ativo: true, preco: 990, vendas: nv, faturamento: fat - 9000, bump: 37 },
      { id: '2', nome: 'Rotina do Sono Tranquilo', slug: 'sem-tela-extra-sono', ativo: true, preco: 1490, vendas: 9, faturamento: 9000, bump: 0 },
    ],
    gastos: [
      { id: 'a', dia: dia(0), categoria: 'anuncio', descricao: 'Meta · campanha 17h30', valor_cents: 14000, origem: 'manual' },
      { id: 'b', dia: dia(1), categoria: 'anuncio', descricao: 'Meta · campanha 17h30', valor_cents: 10000, origem: 'manual' },
      { id: 'c', dia: dia(3), categoria: 'ferramenta', descricao: 'Domínio', valor_cents: 4990, origem: 'manual' },
    ],
    pedidos: [
      { id: 'x1', status: 'paid', amount_cents: 1780, name: 'Mãe Exemplo', email: 'exemplo@teste.com', created_at: hoje.toISOString(), paid_at: hoje.toISOString(), with_bump: true, utm: { utm_campaign: '17h30' }, product_id: '1', produto: 'Troca a Tela' },
      { id: 'x2', status: 'pending', amount_cents: 990, name: 'Outra Mãe', email: 'outra@teste.com', created_at: hoje.toISOString(), paid_at: null, with_bump: false, utm: null, product_id: '1', produto: 'Troca a Tela' },
      { id: 'x3', status: 'expired', amount_cents: 990, name: 'Mais Uma', email: 'mais@teste.com', created_at: hoje.toISOString(), paid_at: null, with_bump: false, utm: null, product_id: '1', produto: 'Troca a Tela' },
    ],
    efi: { ativo: true as const, saldo: fat - taxas, recebidos: Array.from({ length: nv }, (_, i) => ({ endToEndId: String(i), valorCents: Math.round(fat / nv), horario: '' })), erro: null },
  } satisfies DadosPainel;

  const base = '/admin/demo';
  const iso = (n: number, h = 14) => new Date(hoje.getTime() - n * 864e5 - h * 36e5).toISOString();
  if (aba === 'vendas') {
    const status = (['todos', 'paid', 'pending', 'expired'].includes(s ?? '') ? s : 'todos') as FiltroStatus;
    const todos = [
      { id: 'v1', status: 'paid', valor: 1480, nome: 'Mãe Exemplo', email: 'exemplo@teste.com', criado: iso(0, 1), pago: iso(0, 1), produto: 'Troca a Tela + Kit Socorro 5 Minutos', origem: 'Página de vendas', campanha: '17h30' },
      { id: 'v2', status: 'paid', valor: 1990, nome: 'Mãe Exemplo', email: 'exemplo@teste.com', criado: iso(0, 1), pago: iso(0, 1), produto: 'Rotina do Sono Tranquilo + Kit Rotina + Kit Socorro', origem: 'Upsell', campanha: '' },
      { id: 'v3', status: 'pending', valor: 990, nome: 'Outra Mãe', email: 'outra@teste.com', criado: iso(0, 2), pago: null, produto: 'Troca a Tela', origem: 'Página de vendas', campanha: 'birra' },
      { id: 'v4', status: 'expired', valor: 990, nome: 'Mais Uma', email: 'mais@teste.com', criado: iso(1), pago: null, produto: 'Troca a Tela', origem: 'Página de vendas', campanha: '17h30' },
    ];
    const v: DadosVendas = { contagem: { todos: 4, paid: 2, pending: 1, expired: 1 }, pedidos: status === 'todos' ? todos : todos.filter((x) => x.status === status) };
    return <AbaVendas d={v} status={status} periodo={periodo} base={base} />;
  }
  if (aba === 'clientes') {
    const c: DadosClientes = {
      resumo: { total: 119, novos: 41, recompra: 34, ativos7d: 72, nuncaUsou: 9, ltv: 1840 },
      clientes: [
        { email: 'exemplo@teste.com', nome: 'Mãe Exemplo', primeira: iso(0), compras: 2, total: 3470, produtos: ['Troca a Tela', 'Kit Socorro 5 Minutos', 'Rotina do Sono Tranquilo'], diasFeitos: 1, ultimoUso: iso(0, 0) },
        { email: 'outra@teste.com', nome: 'Outra Mãe', primeira: iso(3), compras: 1, total: 990, produtos: ['Troca a Tela'], diasFeitos: 4, ultimoUso: iso(0, 3) },
        { email: 'mais@teste.com', nome: 'Mais Uma', primeira: iso(5), compras: 1, total: 1480, produtos: ['Troca a Tela', 'Kit Rotina Visual'], diasFeitos: 0, ultimoUso: null },
      ],
    };
    return <AbaClientes d={c} periodo={periodo} base={base} />;
  }
  if (aba === 'anuncios') {
    const an: DadosAnuncios = {
      gastos: d.gastos,
      resumo: { gasto: anuncios, vendas: nv, cpa: Math.round(anuncios / nv), pix: 289 },
      campanhas: [{ nome: '17h30', pix: 170, vendas: 74, faturamento: 95460 }, { nome: 'birra', pix: 119, vendas: 45, faturamento: 58050 }],
      anuncios: [{ nome: 'video-janta', pix: 120, vendas: 55, faturamento: 70950 }, { nome: 'foto-potes', pix: 98, vendas: 39, faturamento: 50310 }, { nome: 'carrossel', pix: 71, vendas: 25, faturamento: 32250 }],
      fontes: [{ nome: 'meta', pix: 281, vendas: 117, faturamento: 150930 }, { nome: '(sem UTM)', pix: 8, vendas: 2, faturamento: 2580 }],
    };
    return <AbaAnuncios d={an} periodo={periodo} base={base} />;
  }
  if (aba === 'funil') {
    const f: DadosFunil = {
      checkout: { pix: 289, pagos: 119, faturamento: 153510, bump: 44 },
      upsell: { ofertadas: 119, pix: 31, compras: 22, faturamento: 43780 },
      downsell: { ofertadas: 97, pix: 25, compras: 18, faturamento: 17820 },
      roleta: { ofertadas: 64, pix: 14, compras: 9, faturamento: 10410 },
      app: { pix: 12, compras: 7, faturamento: 9230 },
      total: 234750, compradores: 119,
    };
    return <AbaFunil d={f} periodo={periodo} base={base} />;
  }
  return <PainelView d={d} periodo={periodo} taxa base={base} />;
}
