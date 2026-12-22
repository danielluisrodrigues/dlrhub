'use client';
import { useEffect, useRef, useState } from 'react';
import { Check, Copy, QrCode } from 'lucide-react';
import PixLogo from './PixLogo';

export type OfertaView = { id: string; slug: string; nome: string; precoCents: number; deCents: number; expiresAt: string; itens?: string[] };

const brl = (c: number) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dd = (n: number) => String(n).padStart(2, '0');

export function useAgora() {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setAgora(Date.now()), 1000); return () => clearInterval(t); }, []);
  return agora;
}

export function tempoRestante(iso: string, agora: number) {
  const s = Math.max(0, Math.floor((new Date(iso).getTime() - agora) / 1000));
  const h = Math.floor(s / 3600);
  return { acabou: s === 0, texto: h > 0 ? `${h}h${dd(Math.floor((s % 3600) / 60))}` : `${dd(Math.floor(s / 60))}:${dd(s % 60)}` };
}

type Pedido = { orderId: string; amountCents: number; copiaECola: string; qrImage: string | null; mock: boolean };

/** Botão que gera o Pix de uma oferta especial em 1 toque (nome e e-mail já conhecidos) e confirma sozinho. */
export default function OfertaPix({ oferta, name, email, label, onPago, conta = false, demo = false }: { oferta: OfertaView; name: string; email: string; label?: string; onPago?: () => void; conta?: boolean; /** só visual: não chama a API nem gera Pix */ demo?: boolean }) {
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [pago, setPago] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [copiado, setCopiado] = useState(false);
  const poll = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { if (poll.current) clearInterval(poll.current); }, []);

  async function gerar() {
    if (demo) {
      setPedido({ orderId: 'demo', amountCents: oferta.precoCents, copiaECola: '00020126580014BR.GOV.BCB.PIX-DEMONSTRACAO-NAO-PAGUE', qrImage: null, mock: true });
      return;
    }
    setBusy(true); setErr('');
    try {
      const r = await fetch('/api/checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: oferta.slug, oferta: oferta.id, name, email, conta, sourceUrl: location.href }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Algo deu errado');
      setPedido(j);
      poll.current = setInterval(async () => {
        const s = await fetch(`/api/orders/${j.orderId}`).then((x) => x.json()).catch(() => null);
        if (s?.status === 'paid') {
          if (poll.current) clearInterval(poll.current);
          (window as { fbq?: (...a: unknown[]) => void }).fbq?.('track', 'Purchase', { value: j.amountCents / 100, currency: 'BRL', content_name: oferta.nome }, { eventID: j.orderId });
          setPago(true);
          onPago?.();
        }
      }, 4000);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (pago) return <p className="m-0 rounded-2xl bg-white p-4 text-center font-app text-lg text-tinta">✅ {oferta.nome} liberado!</p>;

  if (pedido) return (
    <div className="rounded-2xl bg-white p-4 text-center font-corpo text-tinta">
      <PixLogo size={24} className="mx-auto" />
      <p className="mt-2 mb-3">Pague <b className="font-app text-lg text-roxo">{brl(pedido.amountCents)}</b> e libera na hora.</p>
      <button className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-b-4 border-[#4a32a8] bg-roxo py-3 font-app text-lg text-white"
        onClick={async () => { await navigator.clipboard.writeText(pedido.copiaECola); setCopiado(true); setTimeout(() => setCopiado(false), 2500); }}>
        {copiado ? <><Check size={18} />Copiado!</> : <><Copy size={18} />Copiar código Pix</>}
      </button>
      {pedido.qrImage && (
        <details className="mt-2">
          <summary className="inline-flex cursor-pointer items-center gap-1 text-sm text-roxo"><QrCode size={14} />Mostrar QR Code</summary>
          <img src={pedido.qrImage} alt="QR Code do Pix" width={180} height={180} className="mx-auto mt-2 rounded-xl" />
        </details>
      )}
      <p className="mt-2 mb-0 text-xs text-tinta/60">Esta tela confirma sozinha quando o Pix cair.</p>
      {pedido.mock && <button className="mt-2 cursor-pointer rounded-xl border-0 bg-tinta/60 px-3 py-1.5 text-xs text-white" onClick={() => (demo ? (setPago(true), onPago?.()) : fetch(`/api/dev/pay/${pedido.orderId}`, { method: 'POST' }))}>[teste] simular pagamento</button>}
    </div>
  );

  return (
    <>
      <button disabled={busy} onClick={gerar} className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-b-[5px] border-[#c9a000] bg-sol py-3.5 font-app text-xl text-[#3a2a00] disabled:cursor-wait disabled:opacity-70">
        {busy ? 'Gerando o Pix…' : label ?? `Quero por ${brl(oferta.precoCents)}`}
      </button>
      {err && <p className="mt-2 mb-0 text-center text-sm text-terracota" role="alert">{err}</p>}
    </>
  );
}
