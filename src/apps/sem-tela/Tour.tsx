'use client';
import { useEffect, useLayoutEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

/** Um passo do tutorial. Sem `alvo`, o cartão aparece no meio da tela. */
type Passo = { alvo?: string; titulo: string; texto: string };

const PASSOS: Passo[] = [
  { titulo: 'Oi! Bem-vinda ao Troca a Tela 👋', texto: 'Em 30 segundos eu te mostro onde fica cada coisa.' },
  { alvo: 'dia', titulo: 'Este é o dia de hoje', texto: 'Todo dia tem um tema e 3 brincadeiras. Nas setinhas você vê outros dias.' },
  { alvo: 'atividades', titulo: 'Toque numa brincadeira', texto: 'Abre o passo a passo, o que separar e a dica pra idade. Quando terminar, marque como feita.' },
  { alvo: 'estrelas', titulo: 'Fez as 3? Ganha figurinha ⭐', texto: 'Aqui você vê quantos dias já completou. Com 7 dias, libera o certificado.' },
  { alvo: 'semana', titulo: 'O que separar na semana', texto: 'Uma lista com o material dos próximos 7 dias. Quase sempre é coisa da cozinha.' },
  { alvo: 'nav-explorar', titulo: 'Sem tempo? Procure pela situação', texto: 'Chuva, fila, carro, janta no fogo: o app mostra o que fazer naquele minuto.' },
  { alvo: 'nav-album', titulo: 'O álbum de vocês', texto: 'As figurinhas, as fotos das brincadeiras e o certificado pra imprimir.' },
  { alvo: 'nav-extras', titulo: 'Extras', texto: 'Kits a mais. O que você comprou fica liberado aqui.' },
  { alvo: 'perfil', titulo: 'Nomes das crianças', texto: 'Troque nomes e idades quando quiser. O app usa nas dicas e no certificado.' },
  { titulo: 'Pronto, é só isso! 🎉', texto: 'Dica: salve o app na tela inicial pra abrir como aplicativo. No Android: menu ⋮ do Chrome → "Adicionar à tela inicial". No iPhone: Compartilhar → "Adicionar à Tela de Início".' },
];

type Caixa = { top: number; left: number; width: number; height: number };
const FOLGA = 8;

export default function Tour({ onFim }: { onFim: (comecar: boolean) => void }) {
  const [i, setI] = useState(0);
  const [caixa, setCaixa] = useState<Caixa | null>(null);
  const [tela, setTela] = useState({ w: 375, h: 700 });
  const calmo = useReducedMotion();
  const passo = PASSOS[i];
  const ultimo = i === PASSOS.length - 1;

  // Acha o elemento do passo, rola até ele e mede onde ficou.
  useLayoutEffect(() => {
    const el = passo.alvo ? document.querySelector<HTMLElement>(`[data-tour="${passo.alvo}"]`) : null;
    if (!el) { setCaixa(null); return; }
    const fixo = getComputedStyle(el.closest('nav') ?? el).position === 'fixed';
    // Deixa o destaque perto do topo, pra sobrar espaço pro cartão embaixo.
    if (!fixo) window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 84), behavior: calmo ? 'auto' : 'smooth' });
    // Mede a cada quadro enquanto o passo está aberto (acompanha a rolagem e o teclado do celular).
    let raf = 0;
    let ultimo = '';
    const medir = () => {
      const r = el.getBoundingClientRect();
      const nova = { top: r.top - FOLGA, left: r.left - FOLGA, width: r.width + FOLGA * 2, height: r.height + FOLGA * 2 };
      const chave = `${nova.top|0},${nova.left|0},${nova.width|0},${nova.height|0},${window.innerHeight}`;
      if (chave !== ultimo) {
        ultimo = chave;
        setCaixa(nova);
        setTela({ w: window.innerWidth, h: window.innerHeight });
      }
      raf = requestAnimationFrame(medir);
    };
    medir();
    return () => cancelAnimationFrame(raf);
  }, [i, passo.alvo, calmo]);

  // Esc pula; setas andam.
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFim(false);
      if (e.key === 'ArrowRight' && !ultimo) setI(i + 1);
      if (e.key === 'ArrowLeft' && i > 0) setI(i - 1);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [i, ultimo, onFim]);

  // Cartão embaixo do destaque se couber; senão em cima.
  const embaixo = caixa ? caixa.top + caixa.height + 220 < tela.h : true;
  const posCartao: React.CSSProperties = !caixa
    ? { top: '50%', transform: 'translateY(-50%)' }
    : embaixo ? { top: caixa.top + caixa.height + 14 } : { bottom: tela.h - caixa.top + 18 };

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-labelledby="tour-titulo">
      {/* Fundo escuro com um "buraco" no que está sendo mostrado. */}
      {caixa ? (
        <div
          className={`pointer-events-none absolute rounded-3xl ring-4 ring-sol ${calmo ? '' : 'transition-all duration-300 ease-out'}`}
          style={{ ...caixa, boxShadow: '0 0 0 9999px rgba(30,27,46,.72)' }}
        />
      ) : (
        <div className="absolute inset-0 bg-[rgba(30,27,46,.72)]" />
      )}
      {/* Bloqueia toques no app enquanto o tutorial está aberto. */}
      <div className="absolute inset-0" onClick={(e) => e.stopPropagation()} />

      <motion.div
        key={i}
        className="absolute inset-x-4 mx-auto max-w-sm rounded-3xl bg-white p-5 font-app text-tinta shadow-2xl"
        style={posCartao}
        initial={calmo ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        <p className="m-0 font-corpo text-xs font-bold text-roxo">{i + 1} de {PASSOS.length}</p>
        <h2 id="tour-titulo" className="mt-1 mb-1 text-2xl leading-tight font-medium">{passo.titulo}</h2>
        <p className="m-0 font-corpo text-[15px] leading-snug text-tinta/80">{passo.texto}</p>
        <div className="mt-4 flex gap-1" aria-hidden="true">
          {PASSOS.map((_, j) => <span key={j} className={`h-1.5 flex-1 rounded-full ${j <= i ? 'bg-roxo' : 'bg-areia'}`} />)}
        </div>
        <div className="mt-4 flex items-center gap-2">
          {!ultimo && <button onClick={() => onFim(false)} className="cursor-pointer border-0 bg-transparent p-2 font-corpo text-sm text-tinta/60 underline">Pular</button>}
          <span className="flex-1" />
          {i > 0 && <button onClick={() => setI(i - 1)} className="cursor-pointer rounded-2xl border-2 border-areia bg-white px-4 py-2.5 text-base">Voltar</button>}
          {ultimo ? (
            <button autoFocus onClick={() => onFim(true)} className="cursor-pointer rounded-2xl border-b-4 border-[#4a32a8] bg-roxo px-5 py-2.5 text-base text-white">Começar a 1ª brincadeira</button>
          ) : (
            <button autoFocus onClick={() => setI(i + 1)} className="cursor-pointer rounded-2xl border-b-4 border-[#4a32a8] bg-roxo px-5 py-2.5 text-base text-white">{i === 0 ? 'Me mostra' : 'Próximo'}</button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
