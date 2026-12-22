import { redirect } from 'next/navigation';
import { currentEmail, isAdmin } from '@/lib/supabase/server';
import { ABAS, dadosAnuncios, dadosClientes, dadosDoPainel, dadosFunil, dadosVendas, PERIODOS, taxaConfigurada, type Aba, type FiltroStatus, type Periodo } from '@/lib/painel';
import PainelView from '@/components/admin/PainelView';
import { AbaAnuncios, AbaClientes, AbaFunil, AbaVendas } from '@/components/admin/Abas';

export const dynamic = 'force-dynamic';

export default async function Admin({ searchParams }: { searchParams: Promise<{ p?: string; aba?: string; s?: string }> }) {
  const email = await currentEmail();
  if (!email) redirect('/entrar');
  if (!isAdmin(email)) redirect('/membros');

  const q = await searchParams;
  const periodo: Periodo = PERIODOS.find((x) => x.id === q.p)?.id ?? '7d';
  const aba: Aba = ABAS.find((x) => x.id === q.aba)?.id ?? 'geral';
  const base = '/admin';
  if (aba === 'vendas') {
    const s = (['todos', 'paid', 'pending', 'expired'].includes(q.s ?? '') ? q.s : 'todos') as FiltroStatus;
    return <AbaVendas d={await dadosVendas(periodo, s)} status={s} periodo={periodo} base={base} />;
  }
  if (aba === 'clientes') return <AbaClientes d={await dadosClientes(periodo)} periodo={periodo} base={base} />;
  if (aba === 'anuncios') return <AbaAnuncios d={await dadosAnuncios(periodo)} periodo={periodo} base={base} />;
  if (aba === 'funil') return <AbaFunil d={await dadosFunil(periodo)} periodo={periodo} base={base} />;
  return <PainelView d={await dadosDoPainel(periodo)} periodo={periodo} taxa={taxaConfigurada()} base={base} />;
}
