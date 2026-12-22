import type { Metadata } from 'next';
import { carregarConta } from '@/apps/sem-tela/server';
import { juntarNomes } from '@/apps/sem-tela/familia';
import Livrinho from './Livrinho';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Nossos 30 dias · Troca a Tela' };

export default async function Page({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const { demo } = await searchParams;
  const { criancas } = await carregarConta(demo === '1');
  return <Livrinho nomes={juntarNomes(criancas)} voltar={demo ? '/sem-tela/demo' : '/sem-tela'} />;
}
