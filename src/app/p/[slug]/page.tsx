import { notFound } from 'next/navigation';
import { getProduct } from '@/lib/products';
import { pages } from '@/products/registry';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProduct((await params).slug);
  return { title: p?.name ?? 'Produto' };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  // Só produto com página de vendas própria tem landing. Os extras são vendidos dentro do app.
  const Custom = pages[product.slug];
  if (!Custom) notFound();
  return <Custom product={product} />;
}
