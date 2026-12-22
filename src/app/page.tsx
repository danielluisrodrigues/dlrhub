import { redirect } from 'next/navigation';

/**
 * dlrdigital.app sem nada depois: vai pra landing do produto principal.
 * Quando tiver mais de um produto à venda, esta página vira a vitrine da DLR Digital.
 */
export default function Home() {
  redirect('/p/30-dias-sem-tela');
}
