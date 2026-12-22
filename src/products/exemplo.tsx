import Checkout from '@/components/Checkout';
import { brl, type ProductView } from '@/lib/products';

/** Página de exemplo. Cada produto novo ganha um arquivo assim, montado nos 11 blocos da Fábrica. */
export default function Exemplo({ product }: { product: ProductView }) {
  return (
    <main className="wrap">
      <h1>{product.name}</h1>
      <p>Página de exemplo do hub. A página real de cada produto entra aqui.</p>
      <p>
        {product.compareAtCents && <s className="muted">{brl(product.compareAtCents)}</s>} <b style={{ fontSize: 28 }}>{brl(product.priceCents)}</b>
      </p>
      <Checkout slug={product.slug} productName={product.name} priceCents={product.priceCents} bumps={product.bumps} />
    </main>
  );
}
