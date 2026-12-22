import Checkout from '@/components/Checkout';
import { Sprout } from 'lucide-react';
import StickyCta from '@/components/landing/StickyCta';
import Cartela from '@/components/landing/Cartela';
import { Bilhete, Circulado, Ficha, Ima, Letras, PostIt } from '@/components/landing/Geladeira';
import { EMPRESA, preenchido } from '@/lib/empresa';
import VslPlayer from '@/components/landing/VslPlayer';
import { brl, type ProductView } from '@/lib/products';
import { CAMPOS, diaPorNumero, SITUACOES, TOTAL_DIAS, type Situacao } from '@/apps/sem-tela/atividades';

const TOTAL = TOTAL_DIAS * 3;
/** Fim real do preço de lançamento (31/01/2027, 23h59 de Brasília). Depois disso o preço sobe para R$ 14,90. */
const FIM_LANCAMENTO = '2027-02-01T03:00:00Z';

/** O que a mãe leva no app principal (usado no checkout e na "notinha" da oferta). */
const INCLUI = [
  '90 brincadeiras em 30 dias, todas liberadas no primeiro acesso',
  'Ficha completa: passo a passo, dica por idade e "se não quiser"',
  'Perfil com o nome de até 3 crianças',
  'Busca por situação: chuva, cozinha, pra acalmar…',
  'Lista do que separar na semana',
  'Modo criança com timer de brincadeira',
  'Álbum de figurinhas dos 30 dias',
  'Mapa do desenvolvimento pelos campos da BNCC',
  'Diário de fotos que vira o livrinho "Nossos 30 dias"',
  'Certificado com nome e foto pra imprimir',
  'Cartela dos 30 dias pra pendurar na geladeira',
  'Brincadeiras de presente em datas especiais',
];

/** Fotos (geradas por IA) de cada brincadeira do dia 1. */
const FOTOS_DIA1 = ['/dia1-1.webp', '/dia1-2.webp', '/dia1-3.webp'];

/** VSL: coloque o vídeo em hub/public/vsl.mp4 (vertical 9:16) e troque null por '/vsl.mp4'. */
const VSL: string | null = null;
const VSL_CAPA: string | undefined = undefined; // ex.: '/vsl-capa.webp'

/* Botão de compra: um ímã de plástico roxo (o mesmo roxo do app). */
const cta =
  'w-full cursor-pointer rounded-[1.2rem] border-0 bg-[linear-gradient(180deg,#8569F2_0%,#6C4CE0_45%,#5636C9_100%)] px-6 py-4 font-app text-xl text-white shadow-[0_12px_20px_-10px_rgb(54_32_140/0.75),0_2px_3px_rgb(54_32_140/0.35)] transition hover:brightness-110 active:translate-y-0.5 active:shadow-[0_6px_10px_-6px_rgb(54_32_140/0.75)]';
const ctaClaro = cta
  .replace('bg-[linear-gradient(180deg,#8569F2_0%,#6C4CE0_45%,#5636C9_100%)]', 'bg-[linear-gradient(180deg,#FFE27A_0%,#FFD23F_45%,#F2BD12_100%)]')
  .replace('text-white', 'text-[#3a2a00]');

function Botao({ product, label, claro = false }: { product: ProductView; label: string; claro?: boolean }) {
  return (
    <Checkout
      slug={product.slug} productName={product.name} priceCents={product.priceCents} bumps={product.bumps}
      label={label}
      buttonClassName={claro ? ctaClaro : cta}
      paidHref="/entrar" paidLabel="Abrir o app agora"
      deadline={FIM_LANCAMENTO} deadlineLabel="O preço de lançamento de R$ 9,90 termina em"
      inclui={INCLUI}
      posCompra
    />
  );
}

function Selos({ className = 'text-tinta/75' }: { className?: string }) {
  return <p className={`mt-3 mb-0 text-center text-sm ${className}`}>Pagamento único no Pix · acesso na hora · 30 dias de garantia</p>;
}

/** Título impresso das seções (letra de rótulo, condensada). */
function Titulo({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <h2 className={`m-0 text-balance font-letreiro text-[2rem] leading-[1.02] font-extrabold tracking-[-0.01em] [font-stretch:82%] md:text-[2.8rem] ${className}`}>{children}</h2>;
}

/** Junta entre a porta do freezer e a da geladeira. */
function Junta() {
  return <div aria-hidden="true" className="h-3 bg-[linear-gradient(180deg,#5FA48F_0%,#3E7A68_45%,#8CCDB9_100%)] shadow-[0_6px_10px_-6px_rgb(20_60_48/0.6)]" />;
}

/* --- Telas do app desenhadas (mesmo visual do app de verdade) --- */

function Celular({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`w-[230px] shrink-0 overflow-hidden rounded-[2.2rem] border-[7px] border-tinta bg-creme font-app text-tinta shadow-[0_24px_36px_-20px_rgb(20_50_40/0.7)] ${className}`}>{children}</div>;
}

function TelaHoje() {
  const d = diaPorNumero(1)!;
  return (
    <Celular>
      <div className="m-2.5 rounded-[1.4rem] bg-roxo p-3.5 text-white">
        <p className="m-0 font-corpo text-[10px] opacity-80">Sugestão de hoje</p>
        <p className="m-0 text-2xl">Dia 1</p>
        <p className="m-0 text-sm text-sol">Cores</p>
        <div className="mt-2 flex gap-1">{[1, 1, 0].map((x, i) => <div key={i} className={`h-1.5 flex-1 rounded-full ${x ? 'bg-sol' : 'bg-white/25'}`} />)}</div>
      </div>
      <div className="space-y-2 px-2.5 pb-3">
        {d.atividades.map((a, i) => (
          <div key={a.titulo} className={`flex items-center gap-2 rounded-2xl border-2 bg-white p-2 ${i < 2 ? 'border-agua' : 'border-transparent'}`}>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-agua text-sm text-white">{i < 2 ? '✓' : 3}</span>
            <span className="text-[13px] leading-tight">{a.titulo}<span className="block font-corpo text-[10px] opacity-55">{a.minutos} min</span></span>
          </div>
        ))}
      </div>
    </Celular>
  );
}

function TelaDetalhe() {
  const a = diaPorNumero(3)!.atividades[1];
  return (
    <Celular>
      <div className="bg-rosa px-3.5 pt-3 pb-3.5 text-white">
        <p className="m-0 font-corpo text-[10px] opacity-85">Dia 3 · brincadeira 2</p>
        <p className="m-0 text-xl leading-tight">{a.titulo}</p>
        <div className="mt-1.5 flex gap-1 font-corpo text-[9px]"><span className="rounded-full bg-white/25 px-1.5 py-0.5">15 min</span><span className="rounded-full bg-white/25 px-1.5 py-0.5">Sem impressora</span></div>
      </div>
      <div className="space-y-2 p-2.5 font-corpo text-[11px]">
        <div className="rounded-xl bg-white p-2"><b className="inline-flex items-center gap-1 font-app text-salvia-escura"><Sprout size={12} strokeWidth={2.2} /> O que desenvolve</b><br />{a.desenvolve}</div>
        <div className="rounded-xl bg-white p-2"><b className="font-app">2 a 3 anos</b> · {a.menores}</div>
        <div className="rounded-xl bg-sol/35 p-2"><b className="font-app">Se não quiser</b><br />{a.seNaoQuiser}</div>
      </div>
    </Celular>
  );
}

function TelaExplorar() {
  return (
    <Celular>
      <div className="p-3">
        <p className="m-0 text-lg leading-tight">O que você precisa agora?</p>
        <div className="mt-2 flex flex-wrap gap-1">
          {(['chuva', 'cozinha', 'acalmar', 'energia', 'limpa'] as Situacao[]).map((k, i) => (
            <span key={k} className={`rounded-full px-2 py-1 text-[10px] ${i === 1 ? 'bg-roxo text-white' : 'bg-white'}`}>{SITUACOES[k].nome}</span>
          ))}
        </div>
        <div className="mt-2.5 space-y-1.5">
          {['Ajudante de cozinha', 'Passa-passa com colher', 'Massinha caseira', 'Separar por cor'].map((t, i) => (
            <div key={t} className="flex items-center gap-2 rounded-xl bg-white p-1.5">
              <span className={`h-7 w-7 rounded-lg ${['bg-roxo', 'bg-rosa', 'bg-agua', 'bg-sol'][i]}`} />
              <span className="text-[12px]">{t}</span>
            </div>
          ))}
        </div>
      </div>
    </Celular>
  );
}

/* --- Textos --- */

const cenas = [
  ['6h40', 'Ele acorda e a primeira palavra do dia é "YouTube".'],
  ['17h30', 'A janta no fogo, ele chorando no seu pé, e o celular é o único jeito de você terminar.'],
  ['19h', 'Você tira o tablet e começa a gritaria. Você devolve pra ter paz e se sente culpada.'],
];

const recursos: { titulo: string; texto: string; tela: React.ReactNode }[] = [
  {
    titulo: 'Choveu? Tem "dia de chuva". Tá cozinhando? Tem "enquanto cozinho".',
    texto: 'Você procura pelo aperto do momento: gastar energia, acalmar antes de dormir, sem bagunça, rapidinha. Ou pelo que tem em casa: fita, panela, lençol.',
    tela: <TelaExplorar />,
  },
  {
    titulo: 'Cada ficha já diz o que separar, o passo a passo e o que fazer se ele não quiser.',
    texto: 'Uma versão pra 2 a 3 anos e outra pra 4 a 5 na mesma ficha, perguntas pra puxar conversa e o aviso de segurança quando precisa.',
    tela: <TelaDetalhe />,
  },
  {
    titulo: 'Fez as 3 brincadeiras do dia, ganha uma figurinha no álbum.',
    texto: `São ${TOTAL_DIAS} figurinhas pra completar, na ordem que vocês quiserem. A criança vê o álbum enchendo.`,
    tela: <TelaHoje />,
  },
];

const guardados = [
  ['Com o nome dela', 'Você cadastra nome e idade (até 3 irmãos) e cada ficha mostra a dica certa pra idade de cada um.'],
  ['Diário que vira livrinho', 'Uma foto em cada brincadeira. No fim, vira o livrinho "Nossos 30 dias" pra guardar ou mandar pros avós. As fotos ficam só no seu celular.'],
  ['Certificado com foto', 'Com o nome e uma foto da criança, pra imprimir ou mandar no grupo da família.'],
  ['Mapa do desenvolvimento', 'Quantas brincadeiras de movimento, fala, cores, números e convivência vocês fizeram.'],
  ['Lista da semana', 'Os materiais dos próximos 7 dias numa tela só. Você separa tudo de uma vez.'],
  ['Modo criança', 'Tela grande com timer. Quando acaba, toca um sininho e é hora de guardar.'],
  ['Cartela da geladeira', '30 quadradinhos pra criança marcar com adesivo a cada dia completo.'],
  ['Presentes nas datas', 'Brincadeiras extras que aparecem sozinhas no Carnaval, na Páscoa, no Dia das Mães e nas férias.'],
];

const faq = [
  ['Preciso de impressora?', 'Não. As brincadeiras usam o que costuma ter em casa: fita crepe, panela, garrafa PET, lençol, prendedor. As poucas que usam papel aceitam qualquer folha.'],
  ['É um aplicativo de loja? Ocupa espaço?', 'Não precisa baixar nada. Ele abre no navegador do celular e você pode colocar o ícone na tela inicial, como um app.'],
  ['Serve pra criança de 2 anos?', 'Sim. Toda ficha tem uma versão pra 2 a 3 anos. Fique sempre por perto, principalmente quando a brincadeira usa peças pequenas ou água.'],
  ['E se o meu filho não quiser brincar?', 'Acontece. Por isso cada ficha tem um "se ele não quiser" com um jeito de virar o jogo, como transformar em corrida ou deixar ele ser o chefe.'],
  ['Tenho que fazer todo dia?', `Não. Os ${TOTAL_DIAS} dias ficam liberados desde o primeiro acesso. Você pode seguir o plano na ordem ou abrir só quando precisar.`],
  ['Como eu recebo?', 'Assim que o Pix cai, o acesso chega no seu e-mail. Você entra com um código, sem senha.'],
  ['É assinatura?', 'Não. Você paga uma vez só.'],
  ['E se eu não gostar?', 'Você tem 30 dias pra pedir o dinheiro de volta, sem precisar explicar. É só responder o e-mail de acesso.'],
  ['Por que R$ 9,90?', 'É o preço de lançamento, igual pra todo mundo, até 31 de janeiro de 2027. Depois o app passa a custar R$ 14,90. Quem comprar antes não paga de novo.'],
];

/* Fundo de esmalte da geladeira com o reflexo da luz da cozinha. */
const esmalte =
  'bg-geladeira bg-[linear-gradient(104deg,transparent_0%,rgb(255_255_255/0.32)_14%,transparent_30%,transparent_62%,rgb(255_255_255/0.18)_74%,transparent_86%)]';

export default function SemTela({ product }: { product: ProductView }) {
  const dia1 = diaPorNumero(1)!;
  const porBrincadeira = brl(Math.round(product.priceCents / TOTAL));
  const preco = brl(product.priceCents);
  const giros = [-1.2, 0.8, -0.6];

  return (
    <main className={`min-h-screen overflow-x-hidden font-corpo text-tinta ${esmalte}`}>
      {/* Porta do freezer: topo */}
      <section className="relative mx-auto max-w-6xl px-5 pt-7 pb-14 md:grid md:grid-cols-[1.05fr_1fr] md:items-center md:gap-12 md:pt-14 md:pb-20">
        <span aria-hidden="true" className="absolute top-10 right-0 hidden h-64 w-4 rounded-l-full bg-[linear-gradient(90deg,#d9e4e0,#ffffff_40%,#aebfb9)] shadow-[-4px_6px_10px_-4px_rgb(20_50_40/0.5)] md:block" />
        <div>
          <Letras texto="TROCA A TELA" className="text-[2.05rem] md:text-[2.6rem]" />
          <h1 className="m-0 mt-6">
            <Bilhete giro={-1.5} cor={4} className="max-w-[21rem]">
              <span className="block font-mao text-[1.55rem] leading-[2rem] font-bold">17h30, janta no fogo e ele pedindo o celular?</span>
            </Bilhete>
            <span className="mt-7 block text-balance font-letreiro text-[2.45rem] leading-[1] font-extrabold tracking-[-0.015em] [font-stretch:80%] md:text-[3.6rem]">
              Faça a Troca de <Circulado>15 minutos</Circulado>: uma brincadeira pronta no lugar do celular.
            </span>
          </h1>
          {VSL ? (
            <div className="mt-6"><VslPlayer src={VSL} poster={VSL_CAPA} /></div>
          ) : process.env.NODE_ENV !== 'production' ? (
            <div className="mx-auto mt-6 flex aspect-[9/16] max-h-[40vh] w-full max-w-xs items-center justify-center rounded-3xl border-2 border-dashed border-tinta/30 p-6 text-center text-sm text-tinta/70">
              Espaço da VSL (só aparece pra você). Coloque o vídeo em public/vsl.mp4 e troque VSL pra &apos;/vsl.mp4&apos;.
            </div>
          ) : null}
          <p className="mt-5 mb-0 max-w-xl text-lg leading-relaxed text-tinta/90">
            Um app com {TOTAL} brincadeiras pra crianças de 2 a 5 anos, feitas com fita crepe, panela, lençol e o que mais tiver em casa. Você escolhe pela situação e segue o passo a passo.
          </p>
          <div id="cta-topo" className="mt-6 max-w-md">
            <Botao product={product} label={`Quero o app por ${preco}`} />
            <Selos />
            <p className="mt-2 mb-0 text-center"><a href="#dia1" className="font-app text-[1.05rem] text-caneta underline decoration-2">Ver o dia 1 inteiro, de graça</a></p>
          </div>
        </div>

        <div className="relative mx-auto mt-12 max-w-[22rem] pb-10 md:mt-0 md:max-w-[30rem]">
          <div className="flex items-start justify-center">
            {FOTOS_DIA1.map((f, i) => (
              <div
                key={f}
                className={`relative -mx-2 w-[36%] bg-white p-1.5 pb-5 shadow-[0_18px_28px_-16px_rgb(20_50_40/0.65)] md:p-2 md:pb-7 ${i === 1 ? 'z-10 mt-6' : ''}`}
                style={{ transform: `rotate(${[-6, 2, 7][i]}deg)` }}
              >
                <Ima cor={[3, 1, 0][i]} className="-top-3 left-1/2 -translate-x-1/2" />
                <img src={f} alt="" width={1122} height={1402} className="block aspect-[4/5] w-full object-cover" />
              </div>
            ))}
          </div>
          <PostIt giro={-4} className="absolute -bottom-2 -left-3 w-40 text-base md:-left-8 md:w-44 md:text-[1.15rem]">
            Dia 1: caça às cores, pintura com água e separar por cor
          </PostIt>
        </div>
      </section>

      {/* Bilhete de respostas rápidas */}
      <section className="mx-auto max-w-6xl px-5 pb-14">
        <Bilhete cor={2} giro={0.6} className="mx-auto max-w-2xl">
          <p className="m-0 font-mao text-xl leading-8 font-bold">Antes que você pergunte:</p>
          <ul className="m-0 grid gap-x-8 p-0 md:grid-cols-2">
            {[
              'Versão pra 2–3 e 4–5 anos em cada ficha',
              'Sem impressora: só o que tem em casa',
              'Aviso de segurança em toda brincadeira',
              `As ${TOTAL} liberadas no primeiro acesso`,
            ].map((t) => (
              <li key={t} className="flex list-none gap-2 font-mao text-[1.15rem] leading-8">
                <span aria-hidden="true" className="font-bold text-pincel">✓</span>{t}
              </li>
            ))}
          </ul>
        </Bilhete>
        {/* TODO: quando a professora revisora aprovar, entra aqui: nome, formação, foto e o que ela revisou. */}
      </section>

      <Junta />

      {/* Cenas: a rotina presa na porta */}
      <section className="mx-auto max-w-5xl px-5 py-12 md:grid md:py-16 md:grid-cols-[1fr_1.1fr] md:items-start md:gap-12">
        <div>
          <Titulo>Um dia comum, né?</Titulo>
          <p className="mt-6 mb-0 font-letreiro text-[1.45rem] leading-snug font-semibold [font-stretch:92%] md:text-[1.7rem]">
            O vilão é o <span className="text-pincel">minuto vazio</span>: ele fica sem nada pra fazer, você está ocupada, e o celular é a coisa mais fácil da casa.
          </p>
          <p className="mt-4 mb-0 text-lg text-tinta/85">A culpa não é sua: ninguém inventa brincadeira com a janta no fogo. A Troca de 15 minutos enche esse minuto. Você abre o app, escolhe pela situação e ele já tem o que fazer.</p>
        </div>
        <Bilhete cor={0} giro={1.2} className="mt-10 md:mt-2">
          <ol className="m-0 space-y-8 p-0">
            {cenas.map(([h, t]) => (
              <li key={h} className="flex list-none gap-4">
                <span className="w-14 shrink-0 font-mao text-[1.35rem] leading-8 font-bold text-pincel">{h}</span>
                <span className="font-mao text-[1.2rem] leading-8">{t}</span>
              </li>
            ))}
          </ol>
        </Bilhete>
      </section>

      {/* Como usar + dia 1 grátis */}
      <section id="dia1" className="mx-auto max-w-5xl scroll-mt-4 px-5 pb-12 md:pb-16">
        <Titulo className="md:text-center">O dia 1 inteiro, de graça</Titulo>
        <p className="mt-3 mb-10 text-lg text-tinta/85 md:text-center">É assim que vem cada uma das {TOTAL}. Toque na ficha pra abrir.</p>

        <div className="grid gap-10 md:grid-cols-[17rem_1fr] md:items-start">
          <PostIt giro={-2.5} className="mx-auto w-full max-w-[17rem] text-base md:sticky md:top-6 md:p-5 md:text-[1.15rem]">
            <p className="m-0 text-[1.35rem] font-bold">A Troca de 15 minutos:</p>
            <ol className="m-0 mt-1 space-y-1 pl-5 md:mt-2 md:space-y-2">
              <li>Abra o app: ele mostra a sugestão do dia, ou você escolhe pela situação.</li>
              <li>Separe o que a ficha pede (quase sempre 2 ou 3 coisas da cozinha).</li>
              <li>Brinquem e marquem. Fez as 3 do dia, ganha figurinha.</li>
            </ol>
          </PostIt>

          <div className="space-y-8">
            {dia1.atividades.map((a, i) => {
              return (
                <Ficha key={a.titulo} cor={i + 2} giro={giros[i]}>
                  <details className="group" open={i === 0}>
                    <summary className="flex cursor-pointer list-none items-center gap-3 border-b-2 border-pincel/55 px-5 pt-5 pb-3">
                      <span className="font-mao text-2xl font-bold text-pincel">{i + 1}.</span>
                      <span className="flex-1 font-letreiro text-[1.3rem] leading-tight font-bold [font-stretch:88%]">
                        {a.titulo}
                        <span className="block font-corpo text-sm font-normal text-tinta/65 [font-stretch:100%]">{a.minutos} min · {CAMPOS[a.campo]}</span>
                      </span>
                      <span aria-hidden="true" className="text-xl text-tinta/40 transition group-open:rotate-180">▾</span>
                    </summary>
                    <div className="px-5 pt-4 pb-6 leading-7">
                      <img src={FOTOS_DIA1[i]} alt={`Criança brincando de ${a.titulo.toLowerCase()}`} width={1122} height={1402} loading="lazy" className="mx-auto mb-4 block aspect-[4/5] w-full max-w-sm rotate-1 bg-white object-cover p-2 pb-6 shadow-[0_14px_22px_-14px_rgb(20_50_40/0.6)]" />
                      <p className="m-0"><b className="inline-flex items-center gap-1 text-salvia-escura"><Sprout size={16} strokeWidth={2.2} /> O que desenvolve:</b> {a.desenvolve}</p>
                      <p className="mt-3 mb-0"><b>Separe:</b> {a.materiais.join(', ')}</p>
                      <ol className="mt-2 mb-0 space-y-1 pl-5">{a.passos.map((p) => <li key={p}>{p}</li>)}</ol>
                      <p className="mt-3 mb-0"><b>2 a 3 anos:</b> {a.menores}</p>
                      <p className="mt-1 mb-0"><b>4 a 5 anos:</b> {a.maiores}</p>
                      <PostIt giro={1.5} className="mt-5 text-[1.1rem]"><b>Se não quiser:</b> {a.seNaoQuiser}</PostIt>
                    </div>
                  </details>
                </Ficha>
              );
            })}
          </div>
        </div>
      </section>

      {/* Idade: a régua de crescimento */}
      <section className="mx-auto max-w-4xl px-5 pb-16">
        <Titulo>Serve pra idade do meu filho?</Titulo>
        <div className="mt-8 flex gap-5">
          <div aria-hidden="true" className="relative w-9 shrink-0 rounded-md bg-[#F6CF5A] shadow-[0_10px_16px_-10px_rgb(80_60_0/0.6)] [background-image:repeating-linear-gradient(transparent_0_11px,rgb(60_40_0/0.45)_11px_12px)]" />
          <ol className="m-0 flex-1 space-y-6 p-0">
            {[
              ['5 anos', 'Jogos com regra, primeiras letras sem pressão e desafios de planejar.'],
              ['4 anos', 'Contar, inventar histórias, montar e seguir passo a passo.'],
              ['3 anos', 'Faz de conta, cores e formas, e as primeiras regras de esperar a vez.'],
              ['2 anos', 'Brincadeiras curtas, de mexer, encher e esvaziar, sempre com você do lado.'],
            ].map(([t, d]) => (
              <li key={t} className="relative list-none">
                <span aria-hidden="true" className="absolute top-4 -left-5 h-0.5 w-4 bg-pincel" />
                <p className="m-0 font-mao text-[1.7rem] leading-none font-bold text-pincel">{t}</p>
                <p className="mt-1 mb-0 text-lg">{d}</p>
              </li>
            ))}
          </ol>
        </div>
        <p className="mt-8 mb-0 text-lg text-tinta/85">Cada ficha traz as duas versões, pra 2–3 e pra 4–5 anos. Irmãos de idades diferentes brincam juntos.</p>
      </section>

      <Junta />

      {/* Dentro do app */}
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-5">
          <Titulo>Por dentro do app</Titulo>
          <p className="mt-3 mb-0 text-lg text-tinta/85">Telas de verdade. Arraste pro lado.</p>
        </div>
        <ul className="m-0 mt-8 flex snap-x snap-mandatory gap-8 overflow-x-auto px-5 pb-6 [scrollbar-width:thin] md:mx-auto md:max-w-6xl md:grid md:grid-cols-3 md:overflow-visible">
          {recursos.map((r) => (
            <li key={r.titulo} className="w-[78%] max-w-[20rem] shrink-0 snap-center list-none md:w-auto md:max-w-none">
              <div className="flex justify-center">{r.tela}</div>
              <p className="mt-6 mb-0 font-letreiro text-[1.3rem] leading-tight font-bold [font-stretch:88%]">{r.titulo}</p>
              <p className="mt-2 mb-0 text-tinta/85">{r.texto}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Situações: ímãs de palavras */}
      <section className="mx-auto max-w-4xl px-5 pb-16">
        <Titulo>Uma brincadeira pra cada aperto do dia</Titulo>
        <ul className="m-0 mt-8 flex flex-wrap gap-3 p-0">
          {(Object.keys(SITUACOES) as Situacao[]).map((k, i) => (
            <li
              key={k}
              className="list-none bg-white px-3.5 py-2 font-letreiro text-xl font-semibold [font-stretch:90%] shadow-[0_6px_8px_-5px_rgb(20_50_40/0.55)]"
              style={{ transform: `rotate(${[-2, 1.5, -1, 2.5, -2.5, 1, -1.5][i % 7]}deg)` }}
            >
              {SITUACOES[k].nome.toLowerCase()}
            </li>
          ))}
        </ul>
        <p className="mt-8 mb-0 max-w-2xl text-lg text-tinta/85">
          E cada brincadeira mostra o que ela trabalha, pelos 5 campos de experiência da BNCC da Educação Infantil: movimento, fala, cores e sons, números e convivência.
        </p>
      </section>

      {/* O que o app guarda */}
      <section className="mx-auto max-w-5xl px-5 pb-16">
        <Bilhete cor={5} giro={-0.5}>
          <p className="m-0 font-letreiro text-[1.6rem] leading-8 font-extrabold text-tinta [font-stretch:85%]">O app guarda a história desses 30 dias</p>
          <ul className="m-0 mt-8 grid gap-x-10 p-0 md:grid-cols-2 md:gap-y-8">
            {guardados.map(([t, d]) => (
              <li key={t} className="list-none">
                <p className="m-0 font-mao text-[1.3rem] leading-8 font-bold"><span aria-hidden="true" className="text-pincel md:hidden">✓ </span>{t}</p>
                <p className="m-0 hidden leading-8 text-tinta/85 md:block">{d}</p>
              </li>
            ))}
          </ul>
        </Bilhete>
      </section>

      {/* Oferta: a notinha presa na porta */}
      <section id="comprar" className="px-5 pb-16">
        <div className="relative mx-auto max-w-md">
          <Ima cor={4} className="-top-3 left-1/2 -translate-x-1/2" />
          <div
            className="bg-papel px-6 pt-8 pb-10 font-cupom text-[15px] leading-6 text-[#2a2a2a] shadow-[0_20px_30px_-18px_rgb(20_50_40/0.65)]"
          >
            <p className="m-0 text-center text-lg font-bold">TROCA A TELA</p>
            <p className="m-0 text-center">app de brincadeiras · 2 a 5 anos</p>
            <p className="my-3 overflow-hidden whitespace-nowrap text-tinta/50" aria-hidden="true">{'-'.repeat(60)}</p>
            <ul className="m-0 space-y-1.5 p-0">
              {INCLUI.slice(0, 5).map((t) => <li key={t} className="flex list-none gap-2"><span aria-hidden="true">✓</span>{t}</li>)}
            </ul>
            <details className="group mt-1.5">
              <summary className="cursor-pointer list-none underline decoration-dotted underline-offset-4 group-open:hidden">+ mais {INCLUI.length - 5} itens</summary>
              <ul className="m-0 space-y-1.5 p-0">
                {INCLUI.slice(5).map((t) => <li key={t} className="flex list-none gap-2"><span aria-hidden="true">✓</span>{t}</li>)}
              </ul>
            </details>
            <p className="my-3 overflow-hidden whitespace-nowrap text-tinta/50" aria-hidden="true">{'-'.repeat(60)}</p>
            <div className="flex items-baseline justify-between">
              <span className="text-lg font-bold">TOTAL</span>
              <span className="font-letreiro text-[3.4rem] leading-none font-extrabold text-tinta [font-stretch:80%]">{preco}</span>
            </div>
            <p className="mt-1 mb-0 text-right">pagamento único · {porBrincadeira} por brincadeira</p>
            <p className="mt-3 mb-5 text-center">Preço de lançamento até 31/01/2027.<br />Depois, R$ 14,90.</p>
            <div className="font-corpo text-base leading-normal">
              <Botao product={product} label="Quero começar hoje" />
              <Selos className="text-tinta/70" />
              <p className="mt-3 mb-0 text-center text-sm text-tinta/60">No pagamento, se quiser, dá pra adicionar o Kit Rotina Visual e o Kit Socorro 5 Minutos.</p>
            </div>
          </div>
          <div aria-hidden="true" className="h-3 bg-[radial-gradient(circle_at_8px_0,var(--color-papel)_7px,transparent_7.5px)] bg-[length:16px_12px] bg-repeat-x" />
        </div>
      </section>

      {/* Garantia: carimbo */}
      <section className="px-5 pb-16">
        <div className="mx-auto flex max-w-2xl items-center gap-5">
          <span aria-hidden="true" className="flex h-24 w-24 shrink-0 -rotate-12 flex-col items-center justify-center rounded-full border-[3px] border-pincel text-pincel outline-2 outline-offset-[3px] outline-pincel outline-dashed">
            <span className="font-letreiro text-4xl leading-none font-extrabold [font-stretch:80%]">30</span>
            <span className="font-letreiro text-[11px] font-bold tracking-wide uppercase">dias de garantia</span>
          </span>
          <p className="m-0 text-lg">
            Use com seu filho por até 30 dias. Se não fizer sentido pra vocês, responda o e-mail de acesso e o dinheiro volta inteiro, sem pergunta.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-2xl px-5 pb-16">
        <Titulo className="mb-6">Perguntas que as mães fazem</Titulo>
        <div className="bg-papel px-5 py-2 shadow-[0_14px_24px_-14px_rgb(20_50_40/0.55)]">
          {faq.map(([q, a], i) => (
            <details key={q} className={`group py-4 ${i ? 'border-t border-tinta/12' : ''}`}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-letreiro text-[1.15rem] font-bold [font-stretch:92%]">
                {q}<span aria-hidden="true" className="text-xl text-tinta/40 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 mb-0 text-tinta/85">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <Junta />

      {/* Final: a cartela */}
      <section className="mx-auto max-w-5xl px-5 py-12 md:grid md:py-16 md:grid-cols-[1fr_1fr] md:items-center md:gap-14">
        <Cartela className="mx-auto max-w-sm -rotate-1" />
        <div className="mt-12 md:mt-0">
          <Titulo className="md:text-[3.2rem]">Amanhã às 17h30, você já sabe o que fazer.</Titulo>
          <div id="cta-final" className="mt-8 max-w-md"><Botao product={product} label={`Quero o app por ${preco}`} /></div>
          <Selos className="max-w-md text-tinta/75" />
        </div>
      </section>

      <footer className="bg-[#93CDBA] px-5 pt-8 pb-28 text-center text-sm text-tinta/75 md:pb-10">
        <p className="m-0">{['Troca a Tela', preenchido(EMPRESA.nome), preenchido(EMPRESA.documento)].filter(Boolean).join(' · ')}</p>
        <p className="mt-1 mb-0">
          <a href="/entrar" className="font-bold underline">Já comprei: entrar no app</a> · <a href="/termos" className="underline">Termos de uso</a> · <a href="/privacidade" className="underline">Privacidade</a>{preenchido(EMPRESA.email) ? ` · ${EMPRESA.email}` : ''}
        </p>
        <p className="mx-auto mt-3 mb-0 max-w-xl text-xs">Este site não é do Facebook nem da Meta e não é endossado por eles. Fotos ilustrativas.</p>
      </footer>

      <StickyCta label={`${preco} · Começar`} />
    </main>
  );
}
