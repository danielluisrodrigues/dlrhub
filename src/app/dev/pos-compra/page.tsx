import { notFound } from 'next/navigation';
import { Check } from 'lucide-react';
import Fluxo from './Fluxo';

/** Prévia do upsell e downsell que aparecem depois do Pix pago. Não gera Pix. Não existe em produção. */
export default function PreviaPosCompra() {
  if (process.env.NODE_ENV === 'production') notFound();
  return (
    <main className="min-h-screen bg-tinta/60 px-3 py-6 font-corpo text-tinta">
      <div className="mx-auto max-w-[460px] rounded-[2rem] bg-creme p-6 pb-8 text-center">
        <p className="m-0 mb-4 rounded-xl bg-tinta px-3 py-2 text-xs text-white">Prévia: preços reais, Pix de mentira. Recarregue a página pra começar de novo.</p>
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-sol text-[#3a2a00]"><Check size={40} strokeWidth={3} /></span>
        <h2 className="mt-4 mb-1 font-app text-3xl font-medium">Pagamento confirmado!</h2>
        <p className="mt-0 text-tinta/80">Mandamos o acesso pro seu e-mail. Você também pode entrar agora:</p>
        <Fluxo />
      </div>
    </main>
  );
}
