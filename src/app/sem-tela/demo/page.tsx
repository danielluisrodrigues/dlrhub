import { notFound } from 'next/navigation';
import SemTelaApp from '@/apps/sem-tela/App';

/** Só no PC (npm run dev): o app com dados de mentira, pra ver as telas e tirar print pros criativos. Nada é salvo. */
export default function Demo() {
  if (process.env.NODE_ENV === 'production') notFound();
  return (
    <SemTelaApp
      demo
      email="mae@exemplo.com"
      criancas={[{ nome: 'Maria', idade: 3 }, { nome: 'João', idade: 5 }]}
      feitos={['1-0', '1-1', '1-2', '2-0', '2-1', '2-2', '3-0', '3-1', '3-2', '4-0']}
      extras={[
        { slug: 'sem-tela-extra-sono', nome: 'Rotina do Sono Tranquilo', precoCents: 1490, liberado: true },
        { slug: 'troca-kit-rotina', nome: 'Kit Rotina Visual e Combinados da Tela', precoCents: 790, liberado: true },
        { slug: 'troca-kit-socorro', nome: 'Kit Socorro 5 Minutos', precoCents: 690, liberado: false },
      ]}
    />
  );
}
