import type { ProductView } from '@/lib/products';
import Exemplo from './exemplo';
import SemTela from './sem-tela';

/** Cada produto pode ter a sua página própria. Sem página própria, usa a genérica. */
export const pages: Record<string, (p: { product: ProductView }) => React.ReactNode> = {
  exemplo: Exemplo,
  '30-dias-sem-tela': SemTela,
};
