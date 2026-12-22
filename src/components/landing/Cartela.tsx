'use client';
import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Ima } from './Geladeira';

const CORES = ['#E0412F', '#FFC21A', '#2F6FE0', '#2FA35B', '#6C4CE0', '#FF8A1F'];

function Estrela({ cor }: { cor: string }) {
  return (
    <svg viewBox="0 0 40 40" className="h-[78%] w-[78%]" aria-hidden="true">
      <path
        d="M20 3 L25 14.5 L37.5 15.5 L28 24 L31 36.5 L20 30 L9 36.5 L12 24 L2.5 15.5 L15 14.5 Z"
        fill={cor} stroke="#fff" strokeWidth="2.6" strokeLinejoin="round"
        style={{ filter: 'drop-shadow(0 2px 1.5px rgb(0 0 0 / 0.3))' }}
      />
    </svg>
  );
}

/**
 * A cartela dos 30 dias, presa na geladeira. Os dias 1 a 4 colam o adesivo quando a cartela
 * aparece na tela; a mãe pode tocar nos outros quadradinhos pra colar mais.
 */
export default function Cartela({ preenchidos = 4, className = '' }: { preenchidos?: number; className?: string }) {
  const [extras, setExtras] = useState<Set<number>>(new Set());
  const calmo = useReducedMotion();

  const colar = (n: number) =>
    setExtras((s) => {
      const novo = new Set(s);
      if (novo.has(n)) novo.delete(n); else novo.add(n);
      return novo;
    });

  return (
    <div className={`relative ${className}`}>
      <Ima cor={0} className="-top-3 left-5" />
      <Ima cor={2} className="-top-3 right-5" />
      <div className="bg-papel p-4 pb-5 text-tinta shadow-[0_18px_30px_-16px_rgb(20_50_40/0.6),0_2px_4px_-1px_rgb(20_50_40/0.2)]">
        <p className="m-0 text-center font-letreiro text-lg font-extrabold uppercase [font-stretch:85%]">Nossos 30 dias</p>
        <p className="mt-0.5 mb-3 text-center font-mao text-base text-caneta">um adesivo a cada dia completo</p>
        <ol className="m-0 grid grid-cols-6 gap-1.5 p-0">
          {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => {
            const auto = n <= preenchidos;
            const cheio = auto || extras.has(n);
            const cor = CORES[(n - 1) % CORES.length];
            return (
              <li key={n} className="list-none">
                <button
                  type="button"
                  onClick={() => !auto && colar(n)}
                  aria-label={cheio ? `Dia ${n}, com adesivo` : `Dia ${n}, colar adesivo`}
                  aria-pressed={cheio}
                  disabled={auto}
                  className="relative flex aspect-square w-full cursor-pointer items-center justify-center rounded-md border-[1.5px] border-dashed border-tinta/25 bg-transparent p-0 disabled:cursor-default"
                >
                  <span className="absolute top-0.5 left-1 font-mao text-[11px] leading-none text-tinta/45">{n}</span>
                  {cheio && (
                    <motion.span
                      className="flex h-full w-full items-center justify-center"
                      initial={calmo ? false : { scale: 1.6, rotate: -25, opacity: 0, y: -10 }}
                      {...(auto
                        ? { whileInView: { scale: 1, rotate: (n * 13) % 20 - 10, opacity: 1, y: 0 }, viewport: { once: true, amount: 0.6 } }
                        : { animate: { scale: 1, rotate: (n * 13) % 20 - 10, opacity: 1, y: 0 } })}
                      transition={{ type: 'spring', stiffness: 420, damping: 18, delay: auto && !calmo ? 0.25 + n * 0.22 : 0 }}
                    >
                      <Estrela cor={cor} />
                    </motion.span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
        <p className="mt-3 mb-0 text-center text-xs text-tinta/55">Toque num quadradinho pra colar um adesivo</p>
      </div>
    </div>
  );
}
