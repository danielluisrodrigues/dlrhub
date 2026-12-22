'use client';
import { motion, useReducedMotion } from 'motion/react';

const saida = [0.16, 1, 0.3, 1] as const; // ease-out exponencial

/** O único momento animado da página: os dois celulares chegam e as figurinhas colam. */
export default function HeroPhones({ esquerda, direita }: { esquerda: React.ReactNode; direita: React.ReactNode }) {
  const parado = useReducedMotion();
  const entra = (delay: number, rotate: number, x: string) =>
    parado
      ? { initial: false as const, animate: { rotate, x } }
      : { initial: { opacity: 0, y: 60, rotate: 0, x }, animate: { opacity: 1, y: 0, rotate, x }, transition: { duration: 0.9, delay, ease: saida } };
  const cola = (delay: number, rotate: number) =>
    parado
      ? { initial: false as const, animate: { rotate } }
      : { initial: { opacity: 0, scale: 0.4, rotate: rotate - 25 }, animate: { opacity: 1, scale: 1, rotate }, transition: { type: 'spring' as const, stiffness: 320, damping: 14, delay } };

  return (
    <div className="relative mt-8 flex h-[380px] origin-top scale-[.82] justify-center sm:h-[440px] sm:scale-100 md:mt-0" aria-hidden="true">
      <motion.div className="absolute top-6 left-1/2" {...entra(0.15, -6, '-95%')}>{esquerda}</motion.div>
      <motion.div className="absolute top-0 left-1/2" {...entra(0.3, 3, '-8%')}>{direita}</motion.div>
      <motion.span className="absolute top-2 left-[6%] rounded-2xl bg-rosa px-3 py-2 font-app text-white shadow-[0_6px_14px_-6px_rgb(47_58_47/0.45)] md:left-0" {...cola(0.85, -12)}>
        sem impressora
      </motion.span>
      <motion.span className="absolute right-[4%] bottom-6 rounded-full bg-sol px-4 py-3 font-app text-lg text-[#3a2a00] shadow-[0_6px_14px_-6px_rgb(47_58_47/0.45)]" {...cola(1.05, 8)}>
        ganhou figurinha!
      </motion.span>
    </div>
  );
}
