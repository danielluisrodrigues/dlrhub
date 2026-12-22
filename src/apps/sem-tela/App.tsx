'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Checkout from '@/components/Checkout';
import { supabaseBrowser } from '@/lib/supabase/browser';
import { KIT_ROTINA, KIT_SOCORRO, KIT_SONO, rotina, socorro, SONO_CARTAO, sonoCalma, sonoPlano } from './extras';
import { CAMPOS, dias, diaPorNumero, SITUACOES, TOTAL_DIAS, type Atividade, type Campo, type Situacao } from './atividades';
import { faixa, juntarNomes, limparCriancas, MAX_CRIANCAS, type Crianca } from './familia';
import { especialAtivo, proximoEspecial } from './especiais';
import { apagarFoto, salvarFoto, todasAsFotos } from './fotos';
import Roleta from './Roleta';
import Tour from './Tour';
import IconeApp from '@/components/IconeApp';

type Extra = { slug: string; nome: string; precoCents: number; liberado: boolean };
type Props = { email: string; feitos: string[]; extras: Extra[]; criancas: Crianca[]; demo?: boolean; /** já viu o tutorial do primeiro acesso */ tourVisto?: boolean };
type Aba = 'hoje' | 'explorar' | 'album' | 'extras';
/** Uma brincadeira aberta: do dia (conta no álbum) ou de data especial (não conta). */
type Aberta = { a: Atividade; chave: string; rotulo: string; cor: string; dia?: number; idx: number };

const CORES = ['bg-roxo', 'bg-rosa', 'bg-agua'];
const STICKER = ['bg-sol', 'bg-rosa', 'bg-agua', 'bg-roxo'];
const META = 7;
const brl = (c: number) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const BAGUNCA = ['', 'Pouca bagunça', 'Bagunça média', 'Bagunça boa'];

/** Nomes curtos dos campos da BNCC, em linguagem de mãe. */
export const AREAS: Record<Campo, { icone: string; nome: string }> = {
  corpo: { icone: '🏃', nome: 'Corpo e movimento' },
  tracos: { icone: '🎨', nome: 'Cores, sons e formas' },
  fala: { icone: '🗣️', nome: 'Fala e imaginação' },
  espacos: { icone: '🔢', nome: 'Números, espaço e natureza' },
  eu: { icone: '🤝', nome: 'Emoções e convivência' },
};

const doDia = (n: number, i: number): Aberta | null => {
  const d = diaPorNumero(n);
  if (!d) return null;
  return { a: d.atividades[i], chave: `${n}-${i}`, rotulo: `Dia ${n} · brincadeira ${i + 1}`, cor: CORES[i], dia: n, idx: i };
};

export default function SemTelaApp({ email, feitos, extras, criancas: criancasIniciais, demo = false, tourVisto = false }: Props) {
  const [aba, setAba] = useState<Aba>('hoje');
  const [feito, setFeito] = useState(() => new Set(feitos));
  const [aberta, setAberta] = useState<Aberta | null>(null);
  const [festa, setFesta] = useState<string | null>(null);
  const [perfil, setPerfil] = useState(false);
  const [semana, setSemana] = useState(false);
  const [timer, setTimer] = useState<Atividade | null>(null);
  const [erro, setErro] = useState('');
  const [criancas, setCriancas] = useState<Crianca[]>(criancasIniciais);
  const [boasVindas, setBoasVindas] = useState(criancasIniciais.length === 0);
  const [fotos, setFotos] = useState<Record<string, string>>({});
  const [tour, setTour] = useState(!tourVisto);

  useEffect(() => {
    todasAsFotos().then(setFotos).catch(() => {});
  }, []);

  const completo = (n: number) => [0, 1, 2].every((i) => feito.has(`${n}-${i}`));
  const diasCompletos = dias.filter((d) => completo(d.n)).length;
  const proximo = dias.find((d) => !completo(d.n))?.n ?? dias[dias.length - 1].n;
  const [diaHoje, setDiaHoje] = useState(proximo);
  const nomes = juntarNomes(criancas);

  async function marcar(n: number, i: number) {
    const k = `${n}-${i}`;
    const done = !feito.has(k);
    const antes = feito;
    const novo = new Set(feito);
    if (done) novo.add(k); else novo.delete(k);
    setFeito(novo);
    setErro('');
    if (done && [0, 1, 2].every((j) => novo.has(`${n}-${j}`))) {
      setAberta(null);
      setFesta(diaPorNumero(n)?.icone ?? '⭐');
    }
    if (demo) return;
    const r = await fetch('/api/sem-tela/progresso', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ day: n, idx: i, done }) }).catch(() => null);
    if (!r?.ok) {
      setFeito(antes);
      setErro('Não deu pra salvar. Confira a internet e tente de novo.');
    }
  }

  async function salvarCriancas(lista: Crianca[]) {
    const limpas = limparCriancas(lista);
    setCriancas(limpas);
    if (demo) return true;
    const r = await fetch('/api/sem-tela/familia', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ criancas: limpas }) }).catch(() => null);
    if (!r?.ok) setErro('Não deu pra salvar os nomes. Confira a internet e tente de novo.');
    return !!r?.ok;
  }

  async function trocarFoto(chave: string, arquivo: File | null) {
    try {
      if (arquivo) {
        const dado = await salvarFoto(chave, arquivo);
        setFotos((f) => ({ ...f, [chave]: dado }));
      } else {
        await apagarFoto(chave);
        setFotos((f) => {
          const n = { ...f };
          delete n[chave];
          return n;
        });
      }
    } catch {
      setErro('Não deu pra guardar a foto neste celular. Tente uma foto menor.');
    }
  }

  const abrir = (x: Aberta | null) => x && setAberta(x);

  /** Fim do tutorial: guarda na conta (não aparece mais, em nenhum celular) e, se pediu, abre a 1ª brincadeira. */
  function fimDoTour(comecar: boolean) {
    setTour(false);
    if (!demo) fetch('/api/sem-tela/tour', { method: 'POST' }).catch(() => {});
    window.scrollTo({ top: 0 });
    if (comecar) {
      const i = [0, 1, 2].find((j) => !feito.has(`${proximo}-${j}`)) ?? 0;
      setDiaHoje(proximo);
      abrir(doDia(proximo, i));
    }
  }
  const [sinalRoleta, setSinalRoleta] = useState(0);

  return (
    <div className="min-h-dvh bg-creme pb-28 font-app text-tinta">
      <header className="mx-auto flex max-w-md items-center justify-between px-4 pt-5">
        <span className="flex items-center gap-2 text-lg">
          <IconeApp size={36} className="rotate-[-6deg]" />
          Troca a Tela
        </span>
        <div className="flex items-center gap-2">
          <span data-tour="estrelas" className="rounded-full bg-sol/40 px-3 py-1 text-sm">⭐ {diasCompletos}/{TOTAL_DIAS}</span>
          <button data-tour="perfil" onClick={() => setPerfil(true)} aria-label="Perfil" className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-lg">🙂</button>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 pt-4">
        {aba === 'hoje' && <Roleta email={email} liberada={diasCompletos >= 1} demo={demo} abrirSinal={sinalRoleta} />}
        {aba === 'hoje' && (
          <Hoje
            n={diaHoje} proximo={proximo} feito={feito} completo={completo} diasCompletos={diasCompletos} nomes={nomes}
            onAbrir={(d, i) => abrir(doDia(d, i))} onAbrirEspecial={setAberta} onTrocarDia={setDiaHoje} onSemana={() => setSemana(true)}
          />
        )}
        {aba === 'explorar' && <Explorar feito={feito} onAbrir={(d, i) => abrir(doDia(d, i))} />}
        {aba === 'album' && (
          <Album completo={completo} feito={feito} fotos={fotos} nomes={nomes} demo={demo} onAbrirDia={(n) => { setDiaHoje(n); setAba('hoje'); }} />
        )}
        {aba === 'extras' && <Extras extras={extras} email={email} />}
        {erro && <p className="mt-3 rounded-xl bg-rosa/15 p-3 font-corpo text-sm text-[#a0285a]">{erro}</p>}
      </main>

      <AnimatePresence>
        {aberta && (
          <Detalhe
            key={aberta.chave}
            ab={aberta}
            criancas={criancas}
            foto={fotos[aberta.chave]}
            feito={aberta.dia ? feito.has(aberta.chave) : undefined}
            onFoto={(f) => trocarFoto(aberta.chave, f)}
            onMarcar={aberta.dia ? () => marcar(aberta.dia!, aberta.idx) : undefined}
            onTimer={() => setTimer(aberta.a)}
            onFechar={() => setAberta(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>{festa && <Festa icone={festa} completos={diasCompletos} nomes={nomes} onFechar={() => { setFesta(null); setSinalRoleta((n) => n + 1); }} />}</AnimatePresence>
      <AnimatePresence>
        {perfil && <Perfil email={email} diasCompletos={diasCompletos} criancas={criancas} onSalvar={salvarCriancas} onFechar={() => setPerfil(false)} />}
      </AnimatePresence>
      <AnimatePresence>{semana && <Semana desde={proximo} onFechar={() => setSemana(false)} />}</AnimatePresence>
      <AnimatePresence>{timer && <ModoCrianca a={timer} onFechar={() => setTimer(null)} />}</AnimatePresence>
      <AnimatePresence>
        {boasVindas && !perfil && (
          <BoasVindas onSalvar={async (l) => { if (await salvarCriancas(l)) setBoasVindas(false); }} onPular={() => setBoasVindas(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {tour && !boasVindas && !perfil && !aberta && !festa && aba === 'hoje' && <Tour onFim={fimDoTour} />}
      </AnimatePresence>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-areia bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto flex max-w-md justify-around py-2">
          {([['hoje', '☀️', 'Hoje'], ['explorar', '🔎', 'Explorar'], ['album', '📒', 'Álbum'], ['extras', '🎁', 'Extras']] as const).map(([k, ic, t]) => (
            <button
              key={k}
              data-tour={`nav-${k}`}
              onClick={() => { setAba(k); if (k === 'hoje') setDiaHoje(proximo); window.scrollTo({ top: 0 }); }}
              className={`flex min-w-16 cursor-pointer flex-col items-center rounded-2xl px-3 py-1.5 text-xs transition ${aba === k ? 'bg-roxo/10 text-roxo' : 'opacity-60'}`}
            >
              <span className="text-xl leading-none">{ic}</span>{t}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

/* ---------- Hoje ---------- */

function Hoje({ n, proximo, feito, completo, diasCompletos, nomes, onAbrir, onAbrirEspecial, onTrocarDia, onSemana }: {
  n: number; proximo: number; feito: Set<string>; completo: (n: number) => boolean; diasCompletos: number; nomes: string;
  onAbrir: (d: number, i: number) => void; onAbrirEspecial: (a: Aberta) => void; onTrocarDia: (n: number) => void; onSemana: () => void;
}) {
  const d = diaPorNumero(n);
  const feitosHoje = [0, 1, 2].filter((i) => feito.has(`${n}-${i}`)).length;
  const esp = especialAtivo();
  const vem = esp ? null : proximoEspecial();
  return (
    <>
      <div data-tour="dia" className="rounded-[2rem] bg-roxo p-5 text-white">
        <div className="flex items-center justify-between">
          <p className="m-0 font-corpo text-sm opacity-80">{n === proximo ? (nomes ? `Pra ${nomes} hoje` : 'Sugestão de hoje') : 'Você escolheu'}</p>
          <div className="flex gap-1.5">
            <button disabled={n <= 1} onClick={() => onTrocarDia(n - 1)} aria-label="Dia anterior" className="h-8 w-8 cursor-pointer rounded-full bg-white/15 disabled:opacity-30">‹</button>
            <button disabled={n >= TOTAL_DIAS} onClick={() => onTrocarDia(n + 1)} aria-label="Próximo dia" className="h-8 w-8 cursor-pointer rounded-full bg-white/15 disabled:opacity-30">›</button>
          </div>
        </div>
        <h1 className="mt-1 mb-0 text-4xl font-medium">Dia {n} {d?.icone}</h1>
        <p className="m-0 text-lg text-sol">{d ? d.tema : 'Em preparação'}</p>
        <div className="mt-4 flex gap-1.5">
          {[0, 1, 2].map((i) => <div key={i} className={`h-2.5 flex-1 rounded-full ${feito.has(`${n}-${i}`) ? 'bg-sol' : 'bg-white/25'}`} />)}
        </div>
        <p className="mt-2 mb-0 font-corpo text-sm opacity-80">{feitosHoje} de 3 brincadeiras · {completo(n) ? 'figurinha conquistada!' : 'complete as 3 pra ganhar a figurinha'}</p>
      </div>

      <button data-tour="semana" onClick={onSemana} className="mt-3 flex w-full cursor-pointer items-center gap-3 rounded-3xl bg-white p-4 text-left">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sol/40 text-2xl">🧺</span>
        <span className="flex-1">
          <span className="block text-lg leading-tight">O que separar na semana</span>
          <span className="block font-corpo text-xs opacity-60">Os materiais dos próximos 7 dias numa lista só</span>
        </span>
        <span className="text-xl opacity-30">›</span>
      </button>

      {!d ? (
        <div className="mt-4 rounded-3xl bg-white p-6 text-center">
          <p className="m-0 text-xl">Esse dia está sendo preparado</p>
          <p className="mb-0 font-corpo opacity-70">Enquanto isso, ache uma brincadeira pela situação em Explorar.</p>
        </div>
      ) : (
        <div data-tour="atividades" className="mt-3 space-y-3">
          {d.atividades.map((a, i) => (
            <CartaoAtividade key={a.titulo} a={a} cor={CORES[i]} rotulo={String(i + 1)} feito={feito.has(`${n}-${i}`)} onClick={() => onAbrir(n, i)} />
          ))}
        </div>
      )}

      {esp && (
        <div className="mt-4 rounded-3xl border-2 border-dashed border-[#d0a400] bg-sol/25 p-4">
          <p className="m-0 text-lg">🎁 Presente da estação: {esp.icone} {esp.nome}</p>
          <p className="mt-0.5 mb-3 font-corpo text-xs opacity-70">Brincadeiras extras que aparecem só nessa época. Não contam no álbum.</p>
          <div className="space-y-2.5">
            {esp.atividades.map((a, i) => (
              <CartaoAtividade
                key={a.titulo} a={a} cor="bg-[#d0a400]" rotulo={esp.icone} feito={false}
                onClick={() => onAbrirEspecial({ a, chave: `esp:${esp.id}-${i}`, rotulo: `${esp.nome} · presente`, cor: 'bg-[#c58f00]', idx: i })}
              />
            ))}
          </div>
        </div>
      )}
      {vem && (
        <p className="mt-4 rounded-3xl bg-white/70 p-4 text-center font-corpo text-sm opacity-80">
          🎁 Em {new Date(`${vem.de}T12:00:00`).toLocaleDateString('pt-BR', { month: 'long' })} chegam brincadeiras de presente: {vem.icone} {vem.nome}
        </p>
      )}

      <div className="mt-4 rounded-3xl bg-rosa p-5 text-white">
        {diasCompletos >= META ? (
          <><p className="m-0 text-xl">🏅 Primeira semana completa!</p><p className="mb-0 font-corpo text-sm opacity-90">{diasCompletos} dias no álbum. O certificado já está liberado no Álbum.</p></>
        ) : (
          <>
            <p className="m-0 text-lg">🏅 Meta: {META} dias completos no álbum</p>
            <div className="mt-3 h-3 rounded-full bg-white/30">
              <motion.div className="h-full rounded-full bg-white" initial={{ width: 0 }} animate={{ width: `${(diasCompletos / META) * 100}%` }} />
            </div>
            <p className="mt-2 mb-0 font-corpo text-sm opacity-90">{diasCompletos} de {META} dias completos · ao chegar, libera o certificado</p>
          </>
        )}
      </div>
    </>
  );
}

function CartaoAtividade({ a, cor, rotulo, feito, onClick, sub }: { a: Atividade; cor: string; rotulo: string; feito: boolean; onClick: () => void; sub?: string }) {
  return (
    <motion.button
      whileTap={{ scale: 0.98 }} onClick={onClick}
      className={`flex w-full cursor-pointer items-center gap-3 rounded-3xl border-2 bg-white p-4 text-left ${feito ? 'border-agua' : 'border-transparent'}`}
    >
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-lg text-white ${feito ? 'bg-agua' : cor}`}>{feito ? '✓' : rotulo}</span>
      <span className="min-w-0 flex-1">
        <span className={`block text-lg leading-tight ${feito ? 'opacity-50' : ''}`}>{a.titulo}</span>
        <span className="mt-0.5 block font-corpo text-xs opacity-60">{sub ?? `${a.minutos} min · ${BAGUNCA[a.bagunca].toLowerCase()}`}</span>
        <span className="mt-0.5 line-clamp-1 block font-corpo text-xs text-salvia-escura">{a.desenvolve}</span>
      </span>
      <span className="text-xl opacity-30">›</span>
    </motion.button>
  );
}

/* ---------- Detalhe da brincadeira ---------- */

function Detalhe({ ab, criancas, foto, feito, onFoto, onMarcar, onTimer, onFechar }: {
  ab: Aberta; criancas: Crianca[]; foto?: string; feito?: boolean;
  onFoto: (f: File | null) => void; onMarcar?: () => void; onTimer: () => void; onFechar: () => void;
}) {
  const { a, cor } = ab;
  const [idade, setIdade] = useState<'menores' | 'maiores'>(criancas[0] ? faixa(criancas[0].idade) : 'menores');
  const quem = (k: 'menores' | 'maiores') => juntarNomes(criancas.filter((c) => faixa(c.idade) === k));
  const arquivo = useRef<HTMLInputElement>(null);
  return (
    <motion.div className="fixed inset-0 z-40 flex items-end justify-center bg-tinta/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onFechar}>
      <motion.div
        className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-creme"
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`relative px-5 pt-4 pb-6 text-white ${cor}`}>
          <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-white/40" />
          <button onClick={onFechar} aria-label="Fechar" className="absolute top-4 right-4 h-9 w-9 cursor-pointer rounded-full bg-white/20 text-lg">✕</button>
          <p className="m-0 font-corpo text-sm opacity-85">{ab.rotulo}</p>
          <h2 className="mt-1 mb-3 text-3xl leading-tight font-medium">{a.titulo}</h2>
          <div className="flex flex-wrap gap-1.5 font-corpo text-xs">
            <span className="rounded-full bg-white/20 px-2.5 py-1">⏱ {a.minutos} min</span>
            <span className="rounded-full bg-white/20 px-2.5 py-1">🧰 {a.preparo} min pra preparar</span>
            <span className="rounded-full bg-white/20 px-2.5 py-1">{BAGUNCA[a.bagunca]}</span>
            {a.semImpressora && <span className="rounded-full bg-white/20 px-2.5 py-1">Sem impressora</span>}
          </div>
          <button onClick={onTimer} className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-white/20 py-2.5 text-base text-white">
            ▶️ Modo criança · timer de {a.minutos} min
          </button>
        </div>

        <div className="space-y-4 p-5 font-corpo">
          <section className="rounded-3xl bg-white p-4">
            <p className="m-0 font-app text-sm text-salvia-escura">🌱 O que desenvolve</p>
            <p className="mt-1 mb-0">{a.desenvolve}</p>
            <p className="mt-2 mb-0 text-xs opacity-60">{AREAS[a.campo].icone} {AREAS[a.campo].nome} · campo da BNCC: {CAMPOS[a.campo]}</p>
          </section>

          <section>
            <p className="m-0 mb-2 font-app text-lg">Separe</p>
            <ul className="m-0 space-y-1.5 p-0">
              {a.materiais.map((m) => <li key={m} className="flex list-none gap-2 rounded-2xl bg-white px-3 py-2"><span className="text-salvia-escura">•</span>{m}</li>)}
            </ul>
          </section>

          <section>
            <p className="m-0 mb-2 font-app text-lg">Passo a passo</p>
            <ol className="m-0 space-y-2 p-0">
              {a.passos.map((p, i) => (
                <li key={p} className="flex list-none gap-3">
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-app text-sm text-white ${cor}`}>{i + 1}</span>
                  <span className="pt-0.5">{p}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-3xl bg-white p-4">
            <div className="mb-3 flex gap-1.5 rounded-2xl bg-creme p-1 font-app text-sm">
              {([['menores', '2 a 3 anos'], ['maiores', '4 a 5 anos']] as const).map(([k, t]) => (
                <button key={k} onClick={() => setIdade(k)} className={`flex-1 cursor-pointer rounded-xl py-2 leading-tight ${idade === k ? 'bg-white shadow-sm' : 'opacity-60'}`}>
                  {t}{quem(k) && <span className="block text-[11px] text-roxo">{quem(k)}</span>}
                </button>
              ))}
            </div>
            <p className="m-0">{a[idade]}</p>
          </section>

          <section className="rounded-3xl bg-sol/30 p-4">
            <p className="m-0 font-app text-sm">🙅 Se não quiser</p>
            <p className="mt-1 mb-0">{a.seNaoQuiser}</p>
          </section>

          <section className="rounded-3xl bg-white p-4">
            <p className="m-0 font-app text-sm">💬 Pra conversar enquanto brincam</p>
            <ul className="mt-2 mb-0 space-y-1 pl-5">{a.conversa.map((c) => <li key={c}>{c}</li>)}</ul>
          </section>

          {a.seguranca && (
            <section className="rounded-3xl border-2 border-rosa/40 bg-rosa/10 p-4">
              <p className="m-0 font-app text-sm text-[#a0285a]">⚠️ Atenção</p>
              <p className="mt-1 mb-0">{a.seguranca}</p>
            </section>
          )}

          <section className="rounded-3xl bg-white p-4">
            <p className="m-0 font-app text-sm">📷 Foto pro diário</p>
            <p className="mt-1 mb-3 text-xs opacity-60">Fica guardada só neste celular. No fim, vira o livrinho “Nossos 30 dias”.</p>
            {foto ? (
              <div className="flex items-center gap-3">
                <img src={foto} alt="Foto desta brincadeira" className="h-24 w-24 rounded-2xl object-cover" />
                <div className="flex flex-col gap-2 text-sm">
                  <button onClick={() => arquivo.current?.click()} className="cursor-pointer border-0 bg-transparent p-0 text-left text-roxo underline">Trocar foto</button>
                  <button onClick={() => onFoto(null)} className="cursor-pointer border-0 bg-transparent p-0 text-left opacity-60 underline">Apagar</button>
                </div>
              </div>
            ) : (
              <button onClick={() => arquivo.current?.click()} className="w-full cursor-pointer rounded-2xl border-2 border-dashed border-areia bg-creme py-3 font-app text-roxo">+ Tirar ou escolher foto</button>
            )}
            <input
              ref={arquivo} type="file" accept="image/*" className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) onFoto(f); e.target.value = ''; }}
            />
          </section>

          {onMarcar && (
            <button
              onClick={onMarcar}
              className={`sticky bottom-3 w-full cursor-pointer rounded-2xl py-4 font-app text-xl ${feito ? 'bg-areia text-tinta' : 'border-b-4 border-[#4a32a8] bg-roxo text-white active:translate-y-0.5 active:border-b-2'}`}
            >{feito ? 'Feito ✓ (desmarcar)' : 'Fizemos! ✓'}</button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ---------- Modo criança (timer) ---------- */

function bipe() {
  try {
    const ctx = new AudioContext();
    [0, 0.25, 0.5].forEach((t, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = [660, 880, 1046][i];
      g.gain.setValueAtTime(0.25, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.22);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.24);
    });
  } catch {}
}

function ModoCrianca({ a, onFechar }: { a: Atividade; onFechar: () => void }) {
  const [resta, setResta] = useState(a.minutos * 60);
  const [rodando, setRodando] = useState(false);
  const [total, setTotal] = useState(a.minutos * 60);
  useEffect(() => {
    if (!rodando) return;
    const t = setInterval(() => setResta((r) => {
      if (r <= 1) { setRodando(false); bipe(); return 0; }
      return r - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [rodando]);
  const fim = resta === 0;
  return (
    <motion.div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-roxo p-6 text-center text-white" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <button onClick={onFechar} aria-label="Fechar" className="absolute top-5 right-5 h-11 w-11 cursor-pointer rounded-full bg-white/20 text-xl">✕</button>
      {fim ? (
        <>
          <motion.p className="m-0 text-8xl" animate={{ rotate: [0, -12, 12, -8, 0], scale: [1, 1.15, 1] }} transition={{ duration: 0.9 }}>🎉</motion.p>
          <p className="mt-4 mb-1 text-4xl">Acabou!</p>
          <p className="m-0 font-corpo text-lg opacity-85">Hora de guardar tudo juntos.</p>
          <button onClick={onFechar} className="mt-8 w-full max-w-xs cursor-pointer rounded-2xl border-b-4 border-[#c9a000] bg-sol py-4 text-xl text-[#3a2a00]">Guardamos!</button>
        </>
      ) : (
        <>
          <p className="m-0 font-corpo text-lg opacity-80">Agora é hora de</p>
          <p className="mt-1 mb-6 text-3xl leading-tight">{a.titulo}</p>
          <div className="relative flex h-64 w-64 items-center justify-center">
            <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r="45" fill="none" stroke="rgb(255 255 255 / 0.2)" strokeWidth="8" />
              <circle cx="50" cy="50" r="45" fill="none" stroke="#FFD23F" strokeWidth="8" strokeLinecap="round" strokeDasharray={283} strokeDashoffset={283 * (1 - resta / total)} className="transition-[stroke-dashoffset] duration-1000 ease-linear" />
            </svg>
            <span className="text-6xl tabular-nums" aria-live="off">{String(Math.floor(resta / 60)).padStart(2, '0')}:{String(resta % 60).padStart(2, '0')}</span>
          </div>
          <div className="mt-8 flex w-full max-w-xs gap-2">
            <button onClick={() => setRodando(!rodando)} className="flex-1 cursor-pointer rounded-2xl border-b-4 border-[#c9a000] bg-sol py-4 text-xl text-[#3a2a00]">{rodando ? 'Pausar' : resta === total ? 'Começar' : 'Continuar'}</button>
            <button onClick={() => { setResta((r) => r + 300); setTotal((t) => t + 300); }} className="cursor-pointer rounded-2xl bg-white/20 px-4 text-lg">+5 min</button>
          </div>
          <p className="mt-4 mb-0 font-corpo text-sm opacity-70">Quando acabar, toca um sininho.</p>
        </>
      )}
    </motion.div>
  );
}

/* ---------- Lista da semana ---------- */

function Semana({ desde, onFechar }: { desde: number; onFechar: () => void }) {
  const [ok, setOk] = useState<Set<string>>(new Set());
  const itens = useMemo(() => {
    const mapa = new Map<string, number[]>();
    for (let n = desde; n < desde + 7 && n <= TOTAL_DIAS; n++) {
      for (const a of diaPorNumero(n)?.atividades ?? []) {
        for (const m of a.materiais) {
          const lista = mapa.get(m) ?? [];
          if (!lista.includes(n)) lista.push(n);
          mapa.set(m, lista);
        }
      }
    }
    return [...mapa.entries()];
  }, [desde]);
  const ate = Math.min(TOTAL_DIAS, desde + 6);
  return (
    <motion.div className="fixed inset-0 z-40 flex items-end justify-center bg-tinta/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onFechar}>
      <motion.div className="max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-creme p-5 pb-8 font-corpo" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-areia" />
        <p className="m-0 font-app text-2xl">🧺 O que separar</p>
        <p className="mt-1 mb-4 text-sm opacity-70">Dias {desde} a {ate}. Quase tudo você já tem em casa. Marque o que já separou.</p>
        <ul className="m-0 space-y-1.5 p-0">
          {itens.map(([m, ds]) => {
            const marcado = ok.has(m);
            return (
              <li key={m} className="list-none">
                <button
                  onClick={() => setOk((s) => { const n = new Set(s); if (n.has(m)) n.delete(m); else n.add(m); return n; })}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border-0 bg-white px-3 py-2.5 text-left font-corpo text-base text-tinta"
                >
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 ${marcado ? 'border-agua bg-agua text-white' : 'border-areia'}`}>{marcado && '✓'}</span>
                  <span className={`flex-1 ${marcado ? 'line-through opacity-50' : ''}`}>{m}</span>
                  <span className="shrink-0 text-xs opacity-50">dia {ds.join(', ')}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <button onClick={onFechar} className="mt-5 w-full cursor-pointer rounded-2xl bg-roxo py-3 font-app text-lg text-white">Pronto</button>
      </motion.div>
    </motion.div>
  );
}

/* ---------- Explorar ---------- */

function Explorar({ feito, onAbrir }: { feito: Set<string>; onAbrir: (d: number, i: number) => void }) {
  const [sit, setSit] = useState<Situacao | null>(null);
  const [busca, setBusca] = useState('');
  const todas = useMemo(() => dias.flatMap((d) => d.atividades.map((a, i) => ({ a, dia: d.n, idx: i }))), []);
  const q = busca.trim().toLowerCase();
  const lista = todas.filter(({ a }) => (!sit || a.situacoes.includes(sit)) && (!q || `${a.titulo} ${a.desenvolve} ${a.materiais.join(' ')}`.toLowerCase().includes(q)));
  return (
    <>
      <h1 className="m-0 text-3xl font-medium">O que você precisa agora?</h1>
      <p className="mt-1 mb-4 font-corpo opacity-70">Escolha a situação e pegue a primeira que aparecer.</p>
      <input
        value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar: fita, panela, massinha…"
        className="mb-3 w-full rounded-2xl border-2 border-areia bg-white px-4 py-3 font-corpo outline-none focus:border-roxo"
      />
      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
        <button onClick={() => setSit(null)} className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm ${!sit ? 'bg-tinta text-creme' : 'bg-white'}`}>Todas</button>
        {(Object.keys(SITUACOES) as Situacao[]).map((k) => (
          <button key={k} onClick={() => setSit(sit === k ? null : k)} className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm ${sit === k ? 'bg-roxo text-white' : 'bg-white'}`}>
            {SITUACOES[k].icone} {SITUACOES[k].nome}
          </button>
        ))}
      </div>
      <p className="mb-2 font-corpo text-sm opacity-60">{lista.length} brincadeiras</p>
      <div className="space-y-3">
        {lista.map(({ a, dia, idx }, j) => (
          <CartaoAtividade key={`${dia}-${idx}`} a={a} cor={CORES[j % 3]} rotulo={diaPorNumero(dia)!.icone} feito={feito.has(`${dia}-${idx}`)} onClick={() => onAbrir(dia, idx)} sub={`Dia ${dia} · ${a.minutos} min · ${BAGUNCA[a.bagunca].toLowerCase()}`} />
        ))}
        {lista.length === 0 && <p className="rounded-3xl bg-white p-6 text-center font-corpo">Nada com esse filtro ainda. Tente outra situação.</p>}
      </div>
    </>
  );
}

/* ---------- Álbum, mapa e itens pra imprimir ---------- */

function Album({ completo, feito, fotos, nomes, demo, onAbrirDia }: {
  completo: (n: number) => boolean; feito: Set<string>; fotos: Record<string, string>; nomes: string; demo: boolean; onAbrirDia: (n: number) => void;
}) {
  const contagem = useMemo(() => {
    const c: Record<Campo, number> = { corpo: 0, tracos: 0, fala: 0, espacos: 0, eu: 0 };
    for (const k of feito) {
      const [n, i] = k.split('-').map(Number);
      const a = diaPorNumero(n)?.atividades[i];
      if (a) c[a.campo]++;
    }
    return c;
  }, [feito]);
  const maior = Math.max(1, ...Object.values(contagem));
  const totalFeitas = Object.values(contagem).reduce((s, v) => s + v, 0);
  const qtdFotos = Object.keys(fotos).filter((k) => !k.startsWith('esp:')).length;
  const q = demo ? '?demo=1' : '';
  const fotoDoDia = (n: number) => fotos[`${n}-0`] ?? fotos[`${n}-1`] ?? fotos[`${n}-2`];

  return (
    <>
      <h1 className="m-0 text-3xl font-medium">Álbum de figurinhas</h1>
      <p className="mt-1 mb-5 font-corpo opacity-70">Cada dia completo vira uma figurinha. Faça na ordem que quiser.</p>
      <div className="grid grid-cols-5 gap-2.5">
        {Array.from({ length: TOTAL_DIAS }, (_, i) => i + 1).map((n) => {
          const ok = completo(n);
          const d = diaPorNumero(n);
          const f = ok ? fotoDoDia(n) : undefined;
          return (
            <motion.button
              key={n} whileTap={{ scale: 0.9 }} onClick={() => onAbrirDia(n)}
              className={`relative flex aspect-square cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl ${ok ? STICKER[n % 4] : d ? 'border-2 border-dashed border-areia bg-white' : 'bg-areia/40'}`}
            >
              {f && <img src={f} alt="" className="absolute inset-0 h-full w-full object-cover" />}
              <span className={`relative text-2xl leading-none ${ok ? '' : 'opacity-25 grayscale'} ${f ? 'drop-shadow' : ''}`}>{d?.icone ?? '·'}</span>
              <span className={`relative mt-1 text-[10px] ${f ? 'rounded bg-white/80 px-1' : 'opacity-70'}`}>dia {n}</span>
            </motion.button>
          );
        })}
      </div>

      <section className="mt-6 rounded-3xl bg-white p-5">
        <p className="m-0 text-xl">🌱 Mapa do desenvolvimento</p>
        <p className="mt-1 mb-4 font-corpo text-sm opacity-70">
          {totalFeitas === 0 ? `Marque as brincadeiras como feitas e veja aqui o que ${nomes || 'a criança'} ${nomes.includes(' e ') ? 'praticaram' : 'praticou'}.` : `Até agora, ${nomes || 'a criança'} ${nomes.includes(' e ') ? 'praticaram' : 'praticou'} ${totalFeitas} brincadeiras:`}
        </p>
        <div className="space-y-3 font-corpo">
          {(Object.keys(AREAS) as Campo[]).map((k) => (
            <div key={k}>
              <div className="flex justify-between text-sm"><span>{AREAS[k].icone} {AREAS[k].nome}</span><b className="font-app">{contagem[k]}</b></div>
              <div className="mt-1 h-2.5 rounded-full bg-creme">
                <motion.div className="h-full rounded-full bg-agua" initial={{ width: 0 }} animate={{ width: `${(contagem[k] / maior) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 mb-0 font-corpo text-xs opacity-50">Áreas baseadas nos campos de experiência da BNCC da Educação Infantil. É um registro do que vocês brincaram, não uma avaliação.</p>
      </section>

      <section className="mt-4 space-y-2.5">
        <p className="m-0 text-xl">🖨️ Pra imprimir e guardar</p>
        <LinkImprimir href={`/sem-tela/cartela${q}`} icone="🧲" titulo="Cartela da geladeira" sub="30 quadradinhos pra marcar com adesivo ou caneta" />
        <LinkImprimir
          href={`/sem-tela/certificado${q}`} icone="🏆" titulo="Certificado"
          sub={completo(1) || demo ? 'Com o nome e a foto, pra imprimir ou mandar pra família' : 'Libera quando o primeiro dia ficar completo'}
          travado={!demo && ![...Array(TOTAL_DIAS)].some((_, i) => completo(i + 1))}
        />
        <LinkImprimir href={`/sem-tela/livrinho${q}`} icone="📖" titulo="Livrinho “Nossos 30 dias”" sub={qtdFotos ? `${qtdFotos} fotos no diário até agora` : 'Tire fotos nas brincadeiras e elas viram um livrinho'} />
      </section>
    </>
  );
}

function LinkImprimir({ href, icone, titulo, sub, travado = false }: { href: string; icone: string; titulo: string; sub: string; travado?: boolean }) {
  const corpo = (
    <>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sol/40 text-2xl">{travado ? '🔒' : icone}</span>
      <span className="flex-1">
        <span className="block text-lg leading-tight">{titulo}</span>
        <span className="block font-corpo text-xs opacity-60">{sub}</span>
      </span>
      {!travado && <span className="text-xl opacity-30">›</span>}
    </>
  );
  return travado
    ? <div className="flex items-center gap-3 rounded-3xl bg-white/60 p-4 opacity-70">{corpo}</div>
    : <a href={href} className="flex items-center gap-3 rounded-3xl bg-white p-4 text-tinta no-underline">{corpo}</a>;
}

/* ---------- Extras ---------- */

const INFO: Record<string, { icone: string; resumo: string }> = {
  [KIT_ROTINA]: { icone: '🗓️', resumo: 'Rotina visual feita à mão, combinados da tela, frases pra desligar sem briga e cantinho da calma.' },
  [KIT_SONO]: { icone: '🌙', resumo: `Ritual da noite, plano de 7 noites e ${sonoCalma.length} brincadeiras calmas pra antes de dormir.` },
  [KIT_SOCORRO]: { icone: '🚨', resumo: `${socorro.length} brincadeiras de 5 minutos sem material, pra fila, carro, consultório e restaurante.` },
};

function Extras({ extras, email }: { extras: Extra[]; email: string }) {
  const [aberto, setAberto] = useState<string | null>(null);
  return (
    <>
      <h1 className="m-0 text-3xl font-medium">Extras</h1>
      <p className="mt-1 mb-5 font-corpo opacity-70">Pacotes pra quando vocês quiserem mais.</p>
      {extras.map((e) => {
        const info = INFO[e.slug];
        const verAmostra = !e.liberado && aberto === e.slug;
        return (
          <div key={e.slug} className={`mb-3 rounded-3xl p-5 ${e.liberado ? 'bg-white' : 'border-2 border-dashed border-areia bg-white/60'}`}>
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sol/40 text-2xl">{info?.icone ?? '🎁'}</span>
              <div className="flex-1">
                <p className="m-0 text-lg leading-tight">{e.nome}</p>
                <p className="m-0 font-corpo text-sm opacity-60">{e.liberado ? 'Liberado' : brl(e.precoCents)}</p>
              </div>
            </div>
            {info && <p className="mt-3 mb-0 font-corpo text-sm opacity-80">{info.resumo}</p>}
            {e.liberado ? (
              <button onClick={() => setAberto(aberto === e.slug ? null : e.slug)} className="mt-4 w-full cursor-pointer rounded-2xl bg-roxo py-3 font-app text-lg text-white">
                {aberto === e.slug ? 'Fechar' : 'Abrir'}
              </button>
            ) : (
              <>
                <button onClick={() => setAberto(verAmostra ? null : e.slug)} className="mt-3 cursor-pointer border-0 bg-transparent p-0 font-corpo text-sm text-roxo underline">
                  {verAmostra ? 'Esconder a amostra' : 'Ver uma amostra grátis'}
                </button>
                {verAmostra && <ConteudoExtra slug={e.slug} amostra />}
                <div className="mt-4">
                  <Checkout
                    slug={e.slug} productName={e.nome} priceCents={e.precoCents}
                    label={`Liberar por ${brl(e.precoCents)}`}
                    buttonClassName="w-full cursor-pointer rounded-2xl border-b-4 border-[#c9a000] bg-sol py-3 font-app text-lg text-[#3a2a00]"
                    defaultEmail={email} conta paidHref="/sem-tela" paidLabel="Voltar pro app"
                  />
                </div>
              </>
            )}
            {e.liberado && aberto === e.slug && <ConteudoExtra slug={e.slug} />}
          </div>
        );
      })}
    </>
  );
}

function ConteudoExtra({ slug, amostra = false }: { slug: string; amostra?: boolean }) {
  if (slug === KIT_SONO) {
    const secoes = amostra ? sonoPlano.slice(0, 1) : sonoPlano;
    const calmas = amostra ? sonoCalma.slice(0, 1) : sonoCalma;
    return (
      <div className="mt-4 space-y-3 font-corpo">
        {secoes.map((s) => (
          <div key={s.titulo} className="rounded-2xl bg-creme p-4">
            <p className="m-0 font-app text-lg">{s.icone} {s.titulo}</p>
            {s.texto && <p className="mt-1 mb-2 text-sm opacity-80">{s.texto}</p>}
            {s.itens.length > 0 && <ul className="m-0 pl-5 text-sm">{s.itens.map((i) => <li key={i} className="mb-1">{i}</li>)}</ul>}
          </div>
        ))}
        <p className="mt-4 mb-0 font-app text-lg">🧸 Brincadeiras calmas pra antes de dormir</p>
        {calmas.map((b) => (
          <div key={b.titulo} className="rounded-2xl bg-creme p-4">
            <p className="m-0 font-app text-lg">{b.titulo}</p>
            <ol className="mt-1 mb-0 pl-5 text-sm">{b.passos.map((p) => <li key={p} className="mb-1">{p}</li>)}</ol>
            <p className="mt-2 mb-0 text-sm"><b>2–3 anos:</b> {b.menores}</p>
            <p className="m-0 text-sm"><b>4–5 anos:</b> {b.maiores}</p>
          </div>
        ))}
        {!amostra && (
          <div className="rounded-2xl bg-creme p-4">
            <p className="m-0 font-app text-lg">🗓️ Cartão da rotina da noite</p>
            <p className="mt-1 mb-2 text-sm opacity-80">Desenhem juntos em 6 quadradinhos de papel e colem perto da cama, nesta ordem:</p>
            <div className="grid grid-cols-3 gap-2">{SONO_CARTAO.map(([ic, t]) => <div key={t} className="rounded-xl bg-white p-2 text-center text-sm"><div className="text-2xl">{ic}</div>{t}</div>)}</div>
          </div>
        )}
      </div>
    );
  }
  if (slug === KIT_SOCORRO) {
    const lista = amostra ? socorro.slice(0, 1) : socorro;
    return (
      <div className="mt-4 space-y-3 font-corpo">
        {lista.map((b) => (
          <div key={b.titulo} className="rounded-2xl bg-creme p-4">
            <p className="m-0 font-app text-lg">{b.titulo}</p>
            <p className="mt-0 mb-2 text-xs uppercase tracking-wide opacity-60">{b.onde} · 5 min · sem material</p>
            <ol className="m-0 pl-5 text-sm">{b.passos.map((p) => <li key={p} className="mb-1">{p}</li>)}</ol>
            <p className="mt-2 mb-0 text-sm"><b>2–3 anos:</b> {b.menores}</p>
            <p className="m-0 text-sm"><b>4–5 anos:</b> {b.maiores}</p>
          </div>
        ))}
      </div>
    );
  }
  if (slug === KIT_ROTINA) {
    const lista = amostra ? rotina.slice(2, 3) : rotina;
    return (
      <div className="mt-4 space-y-3 font-corpo">
        {lista.map((s) => (
          <div key={s.titulo} className="rounded-2xl bg-creme p-4">
            <p className="m-0 font-app text-lg">{s.icone} {s.titulo}</p>
            {s.texto && <p className="mt-1 mb-2 text-sm opacity-80">{s.texto}</p>}
            <ul className="m-0 pl-5 text-sm">{s.itens.map((it) => <li key={it} className="mb-1">{it}</li>)}</ul>
          </div>
        ))}
        {!amostra && (
          <a href="/sem-tela/cartoes" target="_blank" className="block rounded-2xl bg-white p-4 text-center font-app text-roxo no-underline">
            🖨️ Cartões da rotina pra imprimir (opcional)
          </a>
        )}
      </div>
    );
  }
  return <p className="mt-3 font-corpo text-sm opacity-70">Conteúdo chegando.</p>;
}

/* ---------- Crianças: boas-vindas e editor ---------- */

function EditorCriancas({ inicial, botao, onSalvar }: { inicial: Crianca[]; botao: string; onSalvar: (l: Crianca[]) => void | Promise<void> }) {
  const [lista, setLista] = useState<Crianca[]>(inicial.length ? inicial : [{ nome: '', idade: 3 }]);
  const [salvando, setSalvando] = useState(false);
  const muda = (i: number, c: Partial<Crianca>) => setLista((l) => l.map((x, j) => (j === i ? { ...x, ...c } : x)));
  const valido = lista.some((c) => c.nome.trim());
  return (
    <div className="font-corpo">
      {lista.map((c, i) => (
        <div key={i} className="mb-3 rounded-3xl bg-white p-4">
          <div className="flex items-center justify-between">
            <label htmlFor={`nome-${i}`} className="font-app text-sm">{i === 0 ? 'Nome da criança' : `Nome da ${i + 1}ª criança`}</label>
            {lista.length > 1 && <button onClick={() => setLista((l) => l.filter((_, j) => j !== i))} className="cursor-pointer border-0 bg-transparent p-0 text-xs opacity-60 underline">remover</button>}
          </div>
          <input
            id={`nome-${i}`} value={c.nome} maxLength={24} autoComplete="off" placeholder="Ex.: Maria"
            onChange={(e) => muda(i, { nome: e.target.value })}
            className="mt-1.5 w-full rounded-2xl border-2 border-areia bg-creme px-4 py-3 text-base outline-none focus:border-roxo"
          />
          <p className="mt-3 mb-1.5 font-app text-sm">Idade</p>
          <div className="flex gap-1.5">
            {([2, 3, 4, 5] as const).map((n) => (
              <button key={n} onClick={() => muda(i, { idade: n })} className={`flex-1 cursor-pointer rounded-xl border-2 py-2 font-app ${c.idade === n ? 'border-roxo bg-roxo text-white' : 'border-areia bg-creme'}`}>{n} anos</button>
            ))}
          </div>
        </div>
      ))}
      {lista.length < MAX_CRIANCAS && (
        <button onClick={() => setLista((l) => [...l, { nome: '', idade: 3 }])} className="mb-3 w-full cursor-pointer rounded-2xl border-2 border-dashed border-areia bg-transparent py-3 font-app text-roxo">+ Adicionar irmão ou irmã</button>
      )}
      <button
        disabled={!valido || salvando}
        onClick={async () => { setSalvando(true); await onSalvar(lista); setSalvando(false); }}
        className="w-full cursor-pointer rounded-2xl border-b-4 border-[#4a32a8] bg-roxo py-3.5 font-app text-lg text-white disabled:opacity-50"
      >{salvando ? 'Salvando…' : botao}</button>
    </div>
  );
}

function BoasVindas({ onSalvar, onPular }: { onSalvar: (l: Crianca[]) => void | Promise<void>; onPular: () => void }) {
  return (
    <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-tinta/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-creme p-5 pb-8" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}>
        <p className="m-0 text-center text-5xl">👋</p>
        <p className="mt-2 mb-1 text-center text-2xl">Pra quem são as brincadeiras?</p>
        <p className="mt-0 mb-5 text-center font-corpo text-sm opacity-70">Com o nome e a idade, o app mostra a dica certa em cada ficha e coloca o nome no certificado. Dá pra cadastrar até 3 irmãos.</p>
        <EditorCriancas inicial={[]} botao="Começar" onSalvar={onSalvar} />
        <button onClick={onPular} className="mt-3 w-full cursor-pointer border-0 bg-transparent font-corpo text-sm opacity-60 underline">Agora não</button>
      </motion.div>
    </motion.div>
  );
}

/* ---------- Festa e perfil ---------- */

function Festa({ icone, completos, nomes, onFechar }: { icone: string; completos: number; nomes: string; onFechar: () => void }) {
  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-tinta/60 p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onFechar}>
      <motion.div className="w-full max-w-xs rounded-[2rem] bg-white p-7 text-center" initial={{ scale: 0.6, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}>
        <motion.div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-sol text-6xl" animate={{ rotate: [0, -10, 10, -6, 0] }} transition={{ delay: 0.3, duration: 0.8 }}>{icone}</motion.div>
        <p className="mt-5 mb-1 text-2xl">Figurinha conquistada!</p>
        <p className="m-0 font-corpo opacity-70">Agora são {completos} no álbum. Mostra pra {nomes || 'criança'} colar!</p>
        {completos === 1 && <p className="mt-3 mb-0 rounded-2xl bg-sol/30 p-3 font-corpo text-sm">🎡 E vocês liberaram a <b>roleta de presente</b>! São 3 giros, e cada um aumenta o desconto.</p>}
        <button className="mt-6 w-full cursor-pointer rounded-2xl border-b-4 border-[#c9a000] bg-sol py-3 text-lg text-[#3a2a00]" onClick={onFechar}>Eba!</button>
      </motion.div>
    </motion.div>
  );
}

function Perfil({ email, diasCompletos, criancas, onSalvar, onFechar }: {
  email: string; diasCompletos: number; criancas: Crianca[]; onSalvar: (l: Crianca[]) => Promise<boolean>; onFechar: () => void;
}) {
  const [ok, setOk] = useState(false);
  async function sair() {
    await supabaseBrowser().auth.signOut();
    location.href = '/entrar';
  }
  return (
    <motion.div className="fixed inset-0 z-40 flex items-end justify-center bg-tinta/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onFechar}>
      <motion.div className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-creme p-5 pb-8 font-corpo" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-areia" />
        <p className="m-0 font-app text-2xl">Sua conta</p>
        <p className="mt-1 mb-4 text-sm opacity-60">{email} · {diasCompletos} dias completos</p>

        <p className="mb-2 font-app text-lg">👧 As crianças</p>
        <EditorCriancas inicial={criancas} botao={ok ? 'Salvo ✓' : 'Salvar'} onSalvar={async (l) => { setOk(await onSalvar(l)); }} />

        <div className="my-4 rounded-3xl bg-white p-4">
          <p className="m-0 font-app text-lg">📲 Coloque na tela inicial</p>
          <p className="mb-0 text-sm opacity-80"><b>Android:</b> no Chrome, toque nos 3 pontinhos e em “Adicionar à tela inicial”.<br /><b>iPhone:</b> no Safari, toque em Compartilhar e em “Adicionar à Tela de Início”.</p>
        </div>
        <button onClick={sair} className="w-full cursor-pointer rounded-2xl bg-areia py-3 font-app">Sair</button>
      </motion.div>
    </motion.div>
  );
}
