'use client';
import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Volume2 } from 'lucide-react';

/**
 * Player de VSL no estilo dos players de venda:
 * - começa sozinho, sem som, em loop, com o aviso "Seu vídeo já começou";
 * - no toque, volta ao início com som e esconde os controles (sem pausar nem pular);
 * - guarda onde a pessoa parou e oferece continuar quando ela volta;
 * - pausa quando a aba sai da tela e segue quando volta.
 * A barra de progresso é a real do vídeo.
 */
export default function VslPlayer({ src, poster, id = 'vsl' }: { src: string; poster?: string; id?: string }) {
  const v = useRef<HTMLVideoElement>(null);
  const [fase, setFase] = useState<'mudo' | 'tocando' | 'retomar' | 'fim'>('mudo');
  const [prog, setProg] = useState(0);
  const chave = `vsl-pos:${id}`;

  useEffect(() => {
    const salvo = Number(localStorage.getItem(chave) || 0);
    if (salvo > 5) setFase('retomar');
    const onVis = () => {
      const el = v.current;
      if (!el) return;
      if (document.hidden) el.pause();
      else el.play().catch(() => {});
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [chave]);

  const comSom = (desde: number) => {
    const el = v.current;
    if (!el) return;
    el.loop = false;
    el.muted = false;
    el.currentTime = desde;
    el.play().catch(() => {});
    setFase('tocando');
  };

  const onTime = () => {
    const el = v.current;
    if (!el || !el.duration) return;
    if (fase === 'tocando') {
      setProg(el.currentTime / el.duration);
      if (Math.floor(el.currentTime) % 3 === 0) localStorage.setItem(chave, String(el.currentTime));
    }
  };

  const onEnded = () => {
    if (fase !== 'tocando') return;
    localStorage.removeItem(chave);
    setFase('fim');
  };

  return (
    <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-3xl bg-tinta shadow-[0_18px_40px_-18px_rgb(47_58_47/0.6)]">
      <video
        ref={v}
        className="block aspect-[9/16] max-h-[70vh] w-full bg-tinta object-cover"
        src={src}
        poster={poster}
        autoPlay muted loop playsInline preload="auto"
        disablePictureInPicture
        controlsList="nodownload noplaybackrate noremoteplayback nofullscreen"
        onContextMenu={(e) => e.preventDefault()}
        onTimeUpdate={onTime}
        onEnded={onEnded}
      />

      {fase === 'mudo' && (
        <button
          type="button" onClick={() => comSom(0)}
          className="absolute inset-0 flex cursor-pointer items-center justify-center border-0 bg-tinta/25 p-6"
          aria-label="Assistir com som"
        >
          <span className="flex flex-col items-center gap-2 rounded-3xl bg-roxo px-6 py-5 text-center text-white shadow-lg">
            <span className="font-app text-lg leading-tight">Seu vídeo já começou</span>
            <Volume2 size={40} className="animate-pulse text-sol" />
            <span className="font-app text-base leading-tight">Toque pra ouvir</span>
          </span>
        </button>
      )}

      {fase === 'retomar' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-tinta/80 p-6 text-center text-white">
          <p className="m-0 font-app text-xl">Você já começou a assistir</p>
          <button type="button" onClick={() => comSom(Number(localStorage.getItem(chave) || 0))} className="flex w-full max-w-60 cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-roxo py-3 font-app text-lg text-white">
            <Play size={20} /> Continuar
          </button>
          <button type="button" onClick={() => comSom(0)} className="flex cursor-pointer items-center gap-1.5 border-0 bg-transparent font-corpo text-white/85 underline">
            <RotateCcw size={16} /> Assistir do início
          </button>
        </div>
      )}

      {fase === 'fim' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-tinta/80 p-6 text-center text-white">
          <button type="button" onClick={() => comSom(0)} className="flex cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-white bg-transparent px-4 py-2 font-app text-white">
            <RotateCcw size={18} /> Ver de novo
          </button>
        </div>
      )}

      {fase === 'tocando' && (
        <div className="absolute inset-x-0 bottom-0 h-1.5 bg-white/20" aria-hidden="true">
          <div className="h-full bg-sol transition-[width] duration-300" style={{ width: `${prog * 100}%` }} />
        </div>
      )}
    </div>
  );
}
