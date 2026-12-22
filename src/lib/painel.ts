import 'server-only';
import { supabaseAdmin } from '@/lib/supabase/server';
import { listarPixRecebidos, saldoEfi } from '@/lib/pix/efi';

const TZ = 'America/Sao_Paulo';
/** Dia (AAAA-MM-DD) no horário de Brasília. */
export const diaSP = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: TZ });
const meiaNoiteSP = (dia: string) => new Date(`${dia}T00:00:00-03:00`);

export type Periodo = 'hoje' | '7d' | '30d' | 'mes';
export const PERIODOS: { id: Periodo; nome: string }[] = [
  { id: 'hoje', nome: 'Hoje' },
  { id: '7d', nome: '7 dias' },
  { id: '30d', nome: '30 dias' },
  { id: 'mes', nome: 'Este mês' },
];

export function inicioDoPeriodo(p: Periodo, agora = new Date()) {
  const hoje = diaSP(agora);
  if (p === 'hoje') return meiaNoiteSP(hoje);
  if (p === 'mes') return meiaNoiteSP(`${hoje.slice(0, 8)}01`);
  const dias = p === '7d' ? 6 : 29;
  return meiaNoiteSP(diaSP(new Date(agora.getTime() - dias * 864e5)));
}

/** Taxa da Efí por Pix recebido (configure no .env: EFI_TAXA_PERCENT e EFI_TAXA_FIXA_CENTS). */
export function taxaPix(valorCents: number) {
  const pct = parseFloat(process.env.EFI_TAXA_PERCENT || '0') || 0;
  const fixa = parseInt(process.env.EFI_TAXA_FIXA_CENTS || '0', 10) || 0;
  return Math.round((valorCents * pct) / 100) + (valorCents > 0 ? fixa : 0);
}
export const taxaConfigurada = () => !!(process.env.EFI_TAXA_PERCENT || process.env.EFI_TAXA_FIXA_CENTS);

type Pedido = {
  id: string; status: string; amount_cents: number; name: string | null; email: string; created_at: string; paid_at: string | null;
  with_bump: boolean | null; utm: Record<string, string> | null; product_id: string;
};
export type Gasto = { id: string; dia: string; categoria: string; descricao: string | null; valor_cents: number; origem: string };

export async function dadosDoPainel(periodo: Periodo) {
  const db = supabaseAdmin();
  const inicio = inicioDoPeriodo(periodo);
  const agora = new Date();

  const [pedidosR, produtosR, gastosR, efi] = await Promise.all([
    db.from('orders')
      .select('id, status, amount_cents, name, email, created_at, paid_at, with_bump, utm, product_id')
      .eq('teste', false)
      .or(`created_at.gte.${inicio.toISOString()},paid_at.gte.${inicio.toISOString()}`)
      .order('created_at', { ascending: false })
      .limit(5000),
    db.from('products').select('id, slug, name, price_cents, active').order('created_at'),
    db.from('gastos').select('id, dia, categoria, descricao, valor_cents, origem').gte('dia', diaSP(inicio)).order('dia', { ascending: false }),
    dadosEfi(inicio, agora),
  ]);

  const pedidos = (pedidosR.data || []) as Pedido[];
  const produtos = produtosR.data || [];
  const gastos = (gastosR.data || []) as Gasto[];
  const nomeProduto = new Map(produtos.map((p) => [p.id, p.name as string]));

  const pagos = pedidos.filter((o) => o.status === 'paid' && o.paid_at && new Date(o.paid_at) >= inicio);
  const gerados = pedidos.filter((o) => new Date(o.created_at) >= inicio);
  const faturamento = pagos.reduce((s, o) => s + o.amount_cents, 0);
  const taxas = pagos.reduce((s, o) => s + taxaPix(o.amount_cents), 0);
  const anuncios = gastos.filter((g) => g.categoria === 'anuncio').reduce((s, g) => s + g.valor_cents, 0);
  const outros = gastos.filter((g) => g.categoria !== 'anuncio').reduce((s, g) => s + g.valor_cents, 0);
  const lucro = faturamento - taxas - anuncios - outros;

  // Série por dia (do início do período até hoje; "hoje" mostra os últimos 7 dias no gráfico).
  const inicioSerie = periodo === 'hoje' ? inicioDoPeriodo('7d') : inicio;
  const dias: string[] = [];
  for (let t = inicioSerie.getTime(); t <= agora.getTime(); t += 864e5) dias.push(diaSP(new Date(t + 3 * 36e5)));
  const serieMap = new Map(dias.map((d) => [d, { dia: d, faturamento: 0, anuncios: 0, vendas: 0 }]));
  for (const o of pedidos) {
    if (o.status !== 'paid' || !o.paid_at) continue;
    const s = serieMap.get(diaSP(new Date(o.paid_at)));
    if (s) { s.faturamento += o.amount_cents; s.vendas++; }
  }
  for (const g of gastos) {
    const s = serieMap.get(g.dia);
    if (s && g.categoria === 'anuncio') s.anuncios += g.valor_cents;
  }

  const porProduto = produtos
    .map((p) => {
      const l = pagos.filter((o) => o.product_id === p.id);
      return {
        id: p.id as string, nome: p.name as string, slug: p.slug as string, ativo: p.active as boolean, preco: p.price_cents as number,
        vendas: l.length,
        faturamento: l.reduce((s, o) => s + o.amount_cents, 0),
        bump: l.length ? Math.round((l.filter((o) => o.with_bump).length / l.length) * 100) : 0,
      };
    })
    .sort((a, b) => b.faturamento - a.faturamento);

  return {
    inicio,
    resumo: {
      faturamento, taxas, anuncios, outros, lucro,
      vendas: pagos.length,
      ticket: pagos.length ? Math.round(faturamento / pagos.length) : 0,
      roas: anuncios ? faturamento / anuncios : null,
      cpa: anuncios && pagos.length ? Math.round(anuncios / pagos.length) : null,
      conversaoPix: gerados.length ? Math.round((gerados.filter((o) => o.status === 'paid').length / gerados.length) * 100) : 0,
      pixGerados: gerados.length,
      bump: pagos.length ? Math.round((pagos.filter((o) => o.with_bump).length / pagos.length) * 100) : 0,
    },
    serie: [...serieMap.values()],
    porProduto,
    gastos,
    pedidos: pedidos.slice(0, 50).map((o) => ({ ...o, produto: nomeProduto.get(o.product_id) ?? '' })),
    efi,
  };
}

/** Lê da Efí: saldo e Pix recebidos no período. Se falhar (sem certificado, sem escopo), mostra o erro no painel. */
async function dadosEfi(inicio: Date, fim: Date) {
  if (process.env.PIX_PROVIDER !== 'efi') return { ativo: false as const };
  const [saldo, recebidos] = await Promise.allSettled([saldoEfi(), listarPixRecebidos(inicio, fim)]);
  return {
    ativo: true as const,
    saldo: saldo.status === 'fulfilled' ? saldo.value : null,
    recebidos: recebidos.status === 'fulfilled' ? recebidos.value : null,
    erro: [saldo, recebidos].find((r) => r.status === 'rejected') ? 'Não foi possível ler tudo da Efí agora.' : null,
  };
}

/* ---------------- Abas ---------------- */

export type Aba = 'geral' | 'vendas' | 'clientes' | 'anuncios' | 'funil';
export const ABAS: { id: Aba; nome: string }[] = [
  { id: 'geral', nome: 'Visão geral' },
  { id: 'vendas', nome: 'Vendas' },
  { id: 'clientes', nome: 'Clientes' },
  { id: 'anuncios', nome: 'Anúncios' },
  { id: 'funil', nome: 'Funil' },
];

const ORIGENS: Record<string, string> = { landing: 'Página de vendas', app: 'Aba Extras do app', upsell: 'Upsell', downsell: 'Downsell', roleta: 'Roleta' };
export const nomeOrigem = (o: string | null) => ORIGENS[o ?? 'landing'] ?? o ?? '';

type PedidoCompleto = Pedido & { origem: string | null; bump_product_ids: string[] | null };

async function pedidosDoPeriodo(inicio: Date) {
  const { data } = await supabaseAdmin().from('orders')
    .select('id, status, amount_cents, name, email, created_at, paid_at, with_bump, utm, product_id, origem, bump_product_ids')
    .eq('teste', false).gte('created_at', inicio.toISOString())
    .order('created_at', { ascending: false }).limit(5000);
  return (data || []) as PedidoCompleto[];
}
async function nomesProdutos() {
  const { data } = await supabaseAdmin().from('products').select('id, name');
  return new Map((data || []).map((p) => [p.id as string, p.name as string]));
}

export type FiltroStatus = 'todos' | 'paid' | 'pending' | 'expired';
export async function dadosVendas(periodo: Periodo, status: FiltroStatus) {
  const [pedidos, nomes] = await Promise.all([pedidosDoPeriodo(inicioDoPeriodo(periodo)), nomesProdutos()]);
  const contagem = { todos: pedidos.length, paid: 0, pending: 0, expired: 0 } as Record<FiltroStatus, number>;
  for (const o of pedidos) if (o.status in contagem) contagem[o.status as FiltroStatus]++;
  const lista = (status === 'todos' ? pedidos : pedidos.filter((o) => o.status === status)).slice(0, 300);
  return {
    contagem,
    pedidos: lista.map((o) => ({
      id: o.id, status: o.status, valor: o.amount_cents, nome: o.name ?? '', email: o.email, criado: o.created_at, pago: o.paid_at,
      produto: [nomes.get(o.product_id), ...(o.bump_product_ids || []).map((b) => nomes.get(b))].filter(Boolean).join(' + '),
      origem: nomeOrigem(o.origem), campanha: o.utm?.utm_campaign ?? '',
    })),
  };
}

export async function dadosClientes(periodo: Periodo) {
  const db = supabaseAdmin();
  const inicio = inicioDoPeriodo(periodo);
  const [{ data: pagos }, nomes, { data: prog }] = await Promise.all([
    db.from('orders').select('email, name, amount_cents, paid_at, product_id, bump_product_ids').eq('teste', false).eq('status', 'paid').order('paid_at').limit(10000),
    nomesProdutos(),
    db.from('sem_tela_progress').select('email, day, done_at').limit(20000),
  ]);
  const progresso = new Map<string, { dias: Set<number>; ultimo: string }>();
  for (const p of prog || []) {
    const x = progresso.get(p.email) ?? { dias: new Set<number>(), ultimo: '' };
    x.dias.add(p.day); if (p.done_at > x.ultimo) x.ultimo = p.done_at;
    progresso.set(p.email, x);
  }
  const m = new Map<string, { email: string; nome: string; primeira: string; compras: number; total: number; produtos: Set<string> }>();
  for (const o of pagos || []) {
    const c = m.get(o.email) ?? { email: o.email, nome: o.name ?? '', primeira: o.paid_at!, compras: 0, total: 0, produtos: new Set<string>() };
    c.compras++; c.total += o.amount_cents;
    for (const id of [o.product_id, ...(o.bump_product_ids || [])]) { const n = nomes.get(id); if (n) c.produtos.add(n); }
    m.set(o.email, c);
  }
  const semana = Date.now() - 7 * 864e5;
  const todos = [...m.values()].map((c) => {
    const p = progresso.get(c.email);
    return { email: c.email, nome: c.nome, primeira: c.primeira, compras: c.compras, total: c.total, produtos: [...c.produtos], diasFeitos: p?.dias.size ?? 0, ultimoUso: p?.ultimo || null };
  });
  const doPeriodo = todos.filter((c) => new Date(c.primeira) >= inicio);
  return {
    resumo: {
      total: todos.length,
      novos: doPeriodo.length,
      recompra: todos.length ? Math.round((todos.filter((c) => c.compras > 1).length / todos.length) * 100) : 0,
      ativos7d: todos.filter((c) => c.ultimoUso && new Date(c.ultimoUso).getTime() >= semana).length,
      nuncaUsou: todos.filter((c) => !c.diasFeitos).length,
      ltv: todos.length ? Math.round(todos.reduce((s, c) => s + c.total, 0) / todos.length) : 0,
    },
    clientes: todos.sort((a, b) => b.primeira.localeCompare(a.primeira)).slice(0, 300),
  };
}

export async function dadosAnuncios(periodo: Periodo) {
  const inicio = inicioDoPeriodo(periodo);
  const [pedidos, { data: gastos }] = await Promise.all([
    pedidosDoPeriodo(inicio),
    supabaseAdmin().from('gastos').select('id, dia, categoria, descricao, valor_cents, origem').gte('dia', diaSP(inicio)).order('dia', { ascending: false }),
  ]);
  const landing = pedidos.filter((o) => !o.origem);
  const grupo = (chave: (o: PedidoCompleto) => string) => {
    const m = new Map<string, { nome: string; pix: number; vendas: number; faturamento: number }>();
    for (const o of landing) {
      const k = chave(o) || '(sem UTM)';
      const x = m.get(k) ?? { nome: k, pix: 0, vendas: 0, faturamento: 0 };
      x.pix++; if (o.status === 'paid') { x.vendas++; x.faturamento += o.amount_cents; }
      m.set(k, x);
    }
    return [...m.values()].sort((a, b) => b.faturamento - a.faturamento || b.pix - a.pix);
  };
  const gastoAnuncio = (gastos || []).filter((g) => g.categoria === 'anuncio').reduce((s, g) => s + g.valor_cents, 0);
  const vendas = landing.filter((o) => o.status === 'paid').length;
  return {
    gastos: (gastos || []) as Gasto[],
    resumo: { gasto: gastoAnuncio, vendas, cpa: vendas && gastoAnuncio ? Math.round(gastoAnuncio / vendas) : null, pix: landing.length },
    campanhas: grupo((o) => o.utm?.utm_campaign ?? ''),
    anuncios: grupo((o) => o.utm?.utm_content ?? ''),
    fontes: grupo((o) => o.utm?.utm_source ?? ''),
  };
}

export async function dadosFunil(periodo: Periodo) {
  const inicio = inicioDoPeriodo(periodo);
  const [pedidos, { data: ofertas }] = await Promise.all([
    pedidosDoPeriodo(inicio),
    supabaseAdmin().from('ofertas').select('origem, created_at').gte('created_at', inicio.toISOString()).limit(10000),
  ]);
  const pagos = (o: PedidoCompleto[]) => o.filter((x) => x.status === 'paid');
  const landing = pedidos.filter((o) => !o.origem);
  const landingPagos = pagos(landing);
  const etapa = (origem: string) => {
    const ofertadas = (ofertas || []).filter((x) => String(x.origem).startsWith(origem)).length;
    const l = pedidos.filter((o) => o.origem === origem);
    const p = pagos(l);
    return { ofertadas, pix: l.length, compras: p.length, faturamento: p.reduce((s, o) => s + o.amount_cents, 0) };
  };
  const app = pedidos.filter((o) => o.origem === 'app');
  return {
    checkout: {
      pix: landing.length, pagos: landingPagos.length,
      faturamento: landingPagos.reduce((s, o) => s + o.amount_cents, 0),
      bump: landingPagos.filter((o) => o.with_bump).length,
    },
    upsell: etapa('upsell'),
    downsell: etapa('downsell'),
    roleta: etapa('roleta'),
    app: { pix: app.length, compras: pagos(app).length, faturamento: pagos(app).reduce((s, o) => s + o.amount_cents, 0) },
    total: pagos(pedidos).reduce((s, o) => s + o.amount_cents, 0),
    compradores: new Set(landingPagos.map((o) => o.email)).size,
  };
}

export type DadosVendas = Awaited<ReturnType<typeof dadosVendas>>;
export type DadosClientes = Awaited<ReturnType<typeof dadosClientes>>;
export type DadosAnuncios = Awaited<ReturnType<typeof dadosAnuncios>>;
export type DadosFunil = Awaited<ReturnType<typeof dadosFunil>>;
