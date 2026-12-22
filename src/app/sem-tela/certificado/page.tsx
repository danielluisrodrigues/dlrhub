import type { Metadata } from 'next';
import { carregarConta } from '@/apps/sem-tela/server';
import { dias } from '@/apps/sem-tela/atividades';
import Certificado from './Certificado';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Certificado · Troca a Tela' };

export default async function Page({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const { demo } = await searchParams;
  const { criancas, feitos } = await carregarConta(demo === '1');
  const f = new Set(feitos);
  const completos = dias.filter((d) => [0, 1, 2].every((i) => f.has(`${d.n}-${i}`))).length;
  return <Certificado criancas={criancas} completos={completos} brincadeiras={feitos.length} voltar={demo ? '/sem-tela/demo' : '/sem-tela'} />;
}
