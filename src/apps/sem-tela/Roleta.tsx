'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { animate, AnimatePresence, motion } from 'motion/react';
import OfertaPix, { tempoRestante, useAgora, type OfertaView } from '@/components/OfertaPix';
import { BENEFICIOS } from './beneficios';

type Degrau = { nivel: number; slugs: string[]; nomes: string[]; precoCents: number; deCents: number };
type Estado = { degraus: Degrau[]; giros: number; oferta: OfertaView | null; expiresAt: string | null };

const brl = (c: number) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const CORES = ['#FF6FA5', '#FFD23F', '#6C4CE0'];
const ICONES = ['🎁', '⭐', '💎'];
const CONFETE = ['#FFD23F', '#FF6FA5', '#6C4CE0', '#4FC3D9', '#ffffff'];

function demoEstado(): Estado {
  const n = ['Kit Socorro 5 Minutos', 'Kit Rotina Visual e Combinados da Tela', 'Rotina do Sono Tranquilo'];
  const s = ['troca-kit-socorro', 'troca-kit-rotina', 'sem-tela-extra-sono'];
  return {
    degraus: [
      { nivel: 1, slugs: s.slice(0, 1), nomes: n.slice(0, 1), precoCents: 490, deCents: 690 },
      { nivel: 2, slugs: s.slice(0, 2), nomes: n.slice(0, 2), precoCents: 990, deCents: 1480 },
      { nivel: 3, slugs: s, nomes: n, precoCents: 1490, deCents: 2970 },
    ],
    giros: 0, oferta: null, expiresAt: null,
  };
}

/* ---------- Som e vibração (sem arquivos: WebAudio) ---------- */
let ctx: AudioContext | null = null;
function tom(freq: number, dur: number, vol = 0.08, tipo: OscillatorType = 'triangle', atraso = 0) {
  try {
    ctx ??= new AudioContext();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = tipo; o.frequency.value = freq;
    const t = ctx.currentTime + atraso;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + dur);
  } catch { /* sem som, tudo bem */ }
}
const vibrar = (p: number | number[]) => { try { navigator.vibrate?.(p); } catch { /* */ } };
/** Catraca: cliques cada vez mais espaçados, como roda de verdade desacelerando. */
function catraca(duracaoMs: number) {
  let t = 0; let passo = 45;
  while (t < duracaoMs - 250) { tom(900, 0.03, 0.05, 'square', t / 1000); t += passo; passo *= 1.075; }
}
const vitoria = () => { [523, 659, 784, 1047].forEach((f, i) => tom(f, 0.35, 0.09, 'triangle', i * 0.11)); vibrar([60, 40, 60, 40, 160]); };

function Confete() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {[...Array(36)].map((_, i) => {
        const x = (i * 37) % 100;
        return (
          <motion.span key={i} className="absolute top-0 block h-2.5 w-1.5 rounded-sm" style={{ left: `${x}%`, background: CONFETE[i % 5] }}
            initial={{ y: -20, rotate: 0, opacity: 1 }} animate={{ y: 520, rotate: 360 + i * 40, opacity: 0 }}
            transition={{ duration: 1.6 + (i % 5) * 0.25, delay: (i % 7) * 0.04, ease: 'easeIn' }} />
        );
      })}
    </div>
  );
}

/** Preço que "cai" do preço do app até o preço do presente. */
function PrecoCaindo({ de, para }: { de: number; para: number }) {
  const [v, setV] = useState(de);
  useEffect(() => {
    const c = animate(de, para, { duration: 1.1, ease: 'easeOut', onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [de, para]);
  return <span className="tabular-nums">{brl(v)}</span>;
}

/**
 * Roleta de 3 giros: presente por completar um dia. A regra aparece na tela:
 * cada giro aumenta o desconto, até todos os extras pelo menor preço. Nada é sorteado.
 */
export default function Roleta({ email, liberada, demo, abrirSinal = 0 }: { email: string; liberada: boolean; demo: boolean; abrirSinal?: number }) {
  const [estado, setEstado] = useState<Estado | null>(null);
  const [aberta, setAberta] = useState(false);
  const [girando, setGirando] = useState(false);
  const [giro, setGiro] = useState(0);
  const [festa, setFesta] = useState(0);
  const [erro, setErro] = useState('');
  const [verTudo, setVerTudo] = useState(false);
  const agora = useAgora();
  const giroRef = useRef(0);
  const travaRef = useRef(false);

  useEffect(() => {
    if (!liberada) return;
    if (demo) { setEstado(demoEstado()); return; }
    fetch('/api/sem-tela/presente').then((r) => r.json()).then((j) => j.degraus && setEstado(j)).catch(() => {});
  }, [liberada, demo]);

  const total = estado?.degraus.length ?? 0;
  const faltaGirar = !!estado && total > 0 && estado.giros < total;
  useEffect(() => {
    if (!faltaGirar) return;
    const chave = `roleta-auto:${email}`;
    if (abrirSinal > 0 || !localStorage.getItem(chave)) {
      localStorage.setItem(chave, '1');
      setAberta(true);
    }
  }, [faltaGirar, abrirSinal, email]);

  if (!liberada || !estado || !total) return null;
  const prazo = estado.expiresAt ? tempoRestante(estado.expiresAt, agora) : null;
  if (prazo?.acabou) return null;
  const atual = estado.giros > 0 ? estado.degraus[estado.giros - 1] : null;
  const restam = total - estado.giros;
  const fatia = 360 / (total * 2);
  const DURACAO = 3400;

  async function girar() {
    // Trava: um toque = um giro, mesmo se tocar de novo enquanto roda.
    if (travaRef.current || !estado) return;
    travaRef.current = true;
    setErro('');
    setGirando(true);
    setVerTudo(false);

    // A roda começa a girar na hora. O resultado é sempre o próximo nível (nada é sorteado),
    // então dá pra saber onde ela para antes de o servidor responder.
    const proximo = estado.giros + 1;
    const alvo = (proximo - 1 + (proximo % 2 ? 0 : total)) % (total * 2);
    const centro = (alvo + 0.5) * fatia;
    const base = giroRef.current - (giroRef.current % 360);
    giroRef.current = base + 360 * 6 + (360 - centro);
    setGiro(giroRef.current);
    catraca(DURACAO);
    vibrar(30);

    const espera = new Promise((r) => setTimeout(r, DURACAO + 150));
    let j: Estado | null;
    if (demo) {
      const d = estado.degraus[proximo - 1];
      j = { ...estado, giros: proximo, expiresAt: estado.expiresAt ?? new Date(Date.now() + 48 * 3600_000).toISOString(),
        oferta: { id: '00000000-0000-0000-0000-000000000000', slug: d.slugs[0], nome: d.nomes.join(' + '), precoCents: d.precoCents, deCents: d.deCents, expiresAt: '' } };
    } else {
      const r = await fetch('/api/sem-tela/presente', { method: 'POST' }).catch(() => null);
      const x = await r?.json().catch(() => null);
      j = r?.ok && x?.degraus ? x : null;
      if (!j) setErro(x?.error || 'Não deu pra girar agora. Tente de novo.');
    }
    await espera;
    if (j) { setEstado(j); setFesta((n) => n + 1); vitoria(); }
    setGirando(false);
    travaRef.current = false;
  }

  const raio = 120;
  const ponto = (a: number) => [130 + raio * Math.sin((a * Math.PI) / 180), 130 - raio * Math.cos((a * Math.PI) / 180)];
  const economia = atual ? atual.deCents - atual.precoCents : 0;

  return (
    <>
      {/* Cartão no topo do app */}
      <motion.button
        initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} whileTap={{ scale: 0.97 }} onClick={() => setAberta(true)}
        className="relative mb-4 flex w-full cursor-pointer items-center gap-3 overflow-hidden rounded-3xl border-0 bg-gradient-to-r from-roxo to-[#8a5cf0] p-4 text-left text-white shadow-[0_8px_0_#4a32a8]"
      >
        <motion.span className="text-5xl" animate={faltaGirar ? { rotate: [0, 360] } : { scale: [1, 1.12, 1] }} transition={{ repeat: Infinity, duration: faltaGirar ? 2.5 : 1.4, ease: faltaGirar ? 'linear' : 'easeInOut' }}>🎡</motion.span>
        <span className="flex-1">
          <span className="block text-xl leading-tight">{faltaGirar ? (estado.giros ? `Ainda tem ${restam} ${restam === 1 ? 'giro' : 'giros'}!` : 'Você ganhou 3 giros! 🎉') : `${atual!.slugs.length} extras por ${brl(atual!.precoCents)}`}</span>
          <span className="block font-corpo text-sm text-sol">{prazo ? `⏳ Seu presente acaba em ${prazo.texto}` : 'Toque pra girar a roleta de presente'}</span>
        </span>
        {faltaGirar && <span className="rounded-full bg-sol px-3 py-1 text-sm font-bold text-[#3a2a00]">GIRAR</span>}
      </motion.button>

      {aberta && createPortal(
        <motion.div className="fixed inset-0 z-[90] flex items-end justify-center bg-[#1b1440]/80 backdrop-blur-sm sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          onClick={(e) => e.target === e.currentTarget && !girando && setAberta(false)}>
          <motion.div className="relative flex max-h-[96dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[2rem] bg-gradient-to-b from-[#2a1d6b] to-roxo font-app text-white sm:rounded-[2rem]" initial={{ y: 80 }} animate={{ y: 0 }}>
            <AnimatePresence>{festa > 0 && !girando && <Confete key={festa} />}</AnimatePresence>
            {!girando && <button onClick={() => setAberta(false)} className="absolute top-4 right-4 z-10 cursor-pointer border-0 bg-transparent text-2xl text-white/70" aria-label="Fechar">✕</button>}

            <div className="flex-1 overflow-auto px-6 pt-6 pb-4">
              <p className="m-0 text-center text-sm text-sol">🎁 PRESENTE POR COMPLETAR UM DIA</p>
              <h2 className="mt-1 mb-1 text-center text-3xl leading-tight font-medium">
                {!atual ? '3 giros. Cada giro, mais desconto!' : estado.giros === total ? 'Desconto máximo!' : `Desconto ${estado.giros} de ${total} liberado!`}
              </h2>

              {/* Os 3 presentes: escondidos até girar */}
              <div className="my-4 flex justify-center gap-2">
                {estado.degraus.map((d) => {
                  const ok = d.nivel <= estado.giros;
                  return (
                    <motion.div key={d.nivel} initial={false} animate={ok ? { rotateY: [90, 0], scale: [0.8, 1.1, 1] } : {}} transition={{ duration: 0.5 }}
                      className={`flex h-16 w-24 flex-col items-center justify-center rounded-2xl ${ok ? 'bg-sol text-[#3a2a00]' : 'border-2 border-dashed border-white/30 bg-white/10 text-white/60'}`}>
                      <span className="text-xl leading-none">{ok ? ICONES[d.nivel - 1] : '🔒'}</span>
                      <span className="mt-1 text-sm leading-none">{ok ? brl(d.precoCents) : `${d.nivel}º giro`}</span>
                    </motion.div>
                  );
                })}
              </div>

              {/* Roda */}
              {(girando || (faltaGirar && !atual)) && (
                <div className="relative mx-auto h-[250px] w-[250px]">
                  <motion.div className="absolute -inset-2 rounded-full" animate={{ boxShadow: ['0 0 0 0 #FFD23F66', '0 0 0 14px #FFD23F00'] }} transition={{ repeat: Infinity, duration: 1.4 }} />
                  <motion.svg viewBox="0 0 260 260" className="absolute inset-0 drop-shadow-[0_10px_20px_rgba(0,0,0,0.35)]" animate={{ rotate: giro }} transition={{ duration: DURACAO / 1000, ease: [0.12, 0.65, 0.12, 1] }}>
                    <circle cx="130" cy="130" r="129" fill="#FFD23F" />
                    {[...Array(total * 2)].map((_, k) => {
                      const d = estado.degraus[k % total];
                      const [x1, y1] = ponto(k * fatia);
                      const [x2, y2] = ponto((k + 1) * fatia);
                      const [tx, ty] = [130 + 78 * Math.sin(((k + 0.5) * fatia * Math.PI) / 180), 130 - 78 * Math.cos(((k + 0.5) * fatia * Math.PI) / 180)];
                      return (
                        <g key={k}>
                          <path d={`M130 130 L${x1} ${y1} A${raio} ${raio} 0 0 1 ${x2} ${y2} Z`} fill={CORES[(d.nivel - 1) % 3]} stroke="#fff" strokeWidth="3" />
                          <text x={tx} y={ty + 12} textAnchor="middle" fontSize="34">{ICONES[(d.nivel - 1) % 3]}</text>
                        </g>
                      );
                    })}
                    {[...Array(12)].map((_, k) => { const [x, y] = [130 + 124 * Math.sin((k * 30 * Math.PI) / 180), 130 - 124 * Math.cos((k * 30 * Math.PI) / 180)]; return <circle key={k} cx={x} cy={y} r="3.5" fill="#fff" />; })}
                    <circle cx="130" cy="130" r="26" fill="#fff" stroke="#FFD23F" strokeWidth="5" />
                    <text x="130" y="139" textAnchor="middle" fontSize="24">🎡</text>
                  </motion.svg>
                  <div className="absolute top-[-10px] left-1/2 h-0 w-0 -translate-x-1/2 border-x-[16px] border-t-[28px] border-x-transparent border-t-white drop-shadow" />
                </div>
              )}

              {/* Revelação */}
              {atual && !girando && (
                <motion.div key={estado.giros} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                  className="mt-4 rounded-3xl bg-white p-5 text-center text-tinta">
                  <p className="m-0 text-base text-roxo">{atual.slugs.length === 1 ? 'Você liberou' : `Você liberou ${atual.slugs.length} extras`}</p>
                  <p className="mt-0.5 mb-2 text-lg leading-tight">{atual.nomes.map((n) => n.replace(' e Combinados da Tela', '')).join(' + ')}</p>
                  <p className="m-0 font-corpo text-sm opacity-60"><s>{brl(atual.deCents)}</s> no app</p>
                  <p className="m-0 text-5xl text-roxo"><PrecoCaindo key={estado.giros} de={atual.deCents} para={atual.precoCents} /></p>
                  <motion.p className="mt-2 mb-0 inline-block rounded-full bg-sol px-3 py-1 text-sm font-bold text-[#3a2a00]" initial={{ scale: 0 }} animate={{ scale: [0, 1.2, 1] }} transition={{ delay: 1.1 }}>
                    Você economiza {brl(economia)}
                  </motion.p>
                  {faltaGirar && <p className="mt-3 mb-0 font-corpo text-sm text-tinta/70">Ainda tem {restam} {restam === 1 ? 'giro' : 'giros'}: o próximo libera mais um extra.</p>}
                  <button onClick={() => setVerTudo(!verTudo)} className="mt-3 cursor-pointer border-0 bg-transparent p-0 font-corpo text-sm text-roxo underline">{verTudo ? 'Esconder' : 'Ver o que vem em cada um'}</button>
                  {verTudo && <div className="mt-3 space-y-3 text-left">{atual.slugs.map((s) => <Beneficio key={s} slug={s} />)}</div>}
                </motion.div>
              )}
              {erro && <p className="mt-3 mb-0 text-center font-corpo text-sm text-sol">{erro}</p>}
            </div>

            {/* Botões sempre visíveis */}
            <div className="border-t border-white/10 bg-[#1b1440]/60 px-6 pt-4 pb-6">
              {prazo && <p className="mt-0 mb-2 text-center font-corpo text-xs text-white/70">⏳ Esse preço vale por mais {prazo.texto}</p>}
              {atual && estado.oferta && !girando && (
                demo ? <p className="m-0 mb-2 rounded-2xl bg-white/15 p-3 text-center font-corpo text-sm">[demo] aqui fica o botão “Quero por {brl(atual.precoCents)}”</p>
                  : <motion.div animate={estado.giros === total ? { scale: [1, 1.03, 1] } : {}} transition={{ repeat: Infinity, duration: 1.2 }}>
                      <OfertaPix oferta={estado.oferta} name="" email={email} conta label={`Quero por ${brl(atual.precoCents)}`} />
                    </motion.div>
              )}
              {(faltaGirar || girando) && (
                <motion.button disabled={girando} onClick={girar} whileTap={{ scale: 0.96 }}
                  animate={!girando && !atual ? { scale: [1, 1.04, 1] } : {}} transition={{ repeat: Infinity, duration: 1.1 }}
                  className={`mt-2 w-full cursor-pointer rounded-2xl py-4 text-xl disabled:cursor-wait ${atual ? 'border-2 border-sol bg-transparent text-sol' : 'border-0 border-b-[5px] border-[#c9a000] bg-sol text-[#3a2a00]'}`}>
                  {girando ? 'Girando…' : atual ? `🎡 Girar de novo e liberar mais (${restam})` : '🎡 GIRAR A ROLETA'}
                </motion.button>
              )}
            </div>
          </motion.div>
        </motion.div>,
        document.body,
      )}
    </>
  );
}

function Beneficio({ slug }: { slug: string }) {
  const b = BENEFICIOS[slug];
  if (!b) return null;
  return (
    <div className="rounded-2xl bg-creme p-3">
      <p className="m-0 text-base leading-tight">{b.icone} {b.nome}</p>
      <p className="m-0 font-corpo text-sm text-roxo">{b.frase}</p>
      <ul className="mt-1.5 mb-0 space-y-1 p-0 font-corpo">
        {b.itens.map((i) => <li key={i} className="flex list-none gap-1.5 text-sm font-bold leading-snug"><span className="text-agua">✓</span>{i}</li>)}
      </ul>
    </div>
  );
}
