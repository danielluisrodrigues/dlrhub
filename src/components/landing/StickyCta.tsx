'use client';
import { useEffect, useState } from 'react';

/** Botão fixo no celular: só aparece depois que o botão do topo sai da tela, e some na área da oferta. */
export default function StickyCta({ label }: { label: string }) {
  const [ver, setVer] = useState(false);
  useEffect(() => {
    // Some quando qualquer botão de compra da página está na tela.
    const alvos = ['cta-topo', 'comprar', 'cta-final'].map((id) => document.getElementById(id)).filter((x): x is HTMLElement => !!x);
    if (!alvos.length) return;
    const visivel = new Map<Element, boolean>(alvos.map((a) => [a, a.id === 'cta-topo']));
    const io = new IntersectionObserver((entradas) => {
      for (const e of entradas) visivel.set(e.target, e.isIntersecting || (e.target.id === 'cta-topo' && e.boundingClientRect.top > 0));
      setVer(![...visivel.values()].some(Boolean));
    });
    alvos.forEach((a) => io.observe(a));
    return () => io.disconnect();
  }, []);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-[#6FB9A2] bg-geladeira p-3 transition-transform duration-300 ease-out md:hidden ${ver ? 'translate-y-0' : 'translate-y-full'}`}
      aria-hidden={!ver}
    >
      <a href="#comprar" tabIndex={ver ? 0 : -1} className="block rounded-[1.1rem] bg-[linear-gradient(180deg,#8569F2_0%,#6C4CE0_45%,#5636C9_100%)] py-3 text-center font-app text-lg text-white no-underline shadow-[0_10px_16px_-10px_rgb(54_32_140/0.75)]">
        {label}
      </a>
    </div>
  );
}
