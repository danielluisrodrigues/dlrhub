'use client';
import { useState } from 'react';
import PosCompra from '@/components/PosCompra';

/** Mesmo comportamento do checkout: o botão de entrar só aparece depois da oferta. */
export default function Fluxo() {
  const [oferta, setOferta] = useState(true);
  return oferta
    ? <PosCompra orderId="00000000-0000-0000-0000-000000000000" demo onFim={() => setOferta(false)} />
    : <a className="mt-4 block rounded-2xl bg-roxo py-4 font-app text-xl text-white no-underline" href="#">Abrir o app agora</a>;
}
