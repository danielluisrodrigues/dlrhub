'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Lock, QrCode, ShieldCheck, X } from 'lucide-react';
import PixLogo from './PixLogo';
import EmailInput, { emailValido } from './EmailInput';
import PosCompra from './PosCompra';
import IconeApp from '@/components/IconeApp';

export type CheckoutBump = { slug: string; name: string; priceCents: number; description?: string | null };

type Props = {
  slug: string;
  productName: string;
  priceCents: number;
  bumps?: CheckoutBump[];
  label?: string;
  buttonClassName?: string;
  defaultName?: string;
  defaultEmail?: string;
  /** Compra de dentro do app: já logada, não pede nome nem e-mail (o servidor usa a conta). */
  conta?: boolean;
  paidHref?: string;
  paidLabel?: string;
  note?: string;
  /** Prazo real (ISO) de uma condição que vale pra todo mundo, ex.: fim do preço de lançamento. Sem prazo, não há cronômetro. */
  deadline?: string;
  deadlineLabel?: string;
  /** Foto do produto no topo do checkout. */
  image?: string;
  /** Quem vende (aparece como "Por: ..."). */
  seller?: string;
  /** Lista do que a pessoa recebe. */
  inclui?: string[];
  /** Depois do pagamento, mostra o upsell/downsell. */
  posCompra?: boolean;
};

type Order = { orderId: string; amountCents: number; copiaECola: string; qrImage: string | null; expiresAt?: string; mock: boolean };

declare global {
  interface Window { fbq?: (...a: unknown[]) => void }
}

const brl = (c: number) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const cookie = (n: string) => document.cookie.split('; ').find((c) => c.startsWith(n + '='))?.split('=')[1] ?? null;
const dd = (n: number) => String(n).padStart(2, '0');

function fbcFromUrl() {
  const id = new URLSearchParams(location.search).get('fbclid');
  return id ? `fb.1.${Date.now()}.${id}` : null;
}

function faltam(iso: string | undefined, agora: number) {
  if (!iso) return null;
  const s = Math.floor((new Date(iso).getTime() - agora) / 1000);
  if (s <= 0) return null;
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

const campo = 'mt-1 w-full rounded-2xl border-2 border-areia bg-white px-4 py-3 font-corpo text-base text-tinta outline-none transition focus:border-roxo';
const rotulo = 'mt-3 block font-corpo text-sm font-bold text-tinta/80';
const botao = 'flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-b-[5px] border-[#4a32a8] bg-roxo px-5 py-4 font-app text-xl text-white transition hover:brightness-110 active:translate-y-0.5 active:border-b-2 disabled:cursor-wait disabled:opacity-70';

/** Botão de compra + janela do Pix (sem sair da página). */
export default function Checkout({ slug, productName, priceCents, bumps = [], label = 'Quero o meu', buttonClassName = 'btn full', defaultName, defaultEmail, conta = false, paidHref = '/entrar', paidLabel = 'Acessar meus materiais', note, deadline, deadlineLabel = 'O preço de lançamento termina em', image, seller, inclui = [], posCompra = false }: Props) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'form' | 'pix' | 'paid'>('form');
  const [ofertaNaTela, setOfertaNaTela] = useState(posCompra);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [marcados, setMarcados] = useState<Set<string>>(new Set());
  const [order, setOrder] = useState<Order | null>(null);
  const [copied, setCopied] = useState(false);
  const [aviso, setAviso] = useState('');
  const [verInclui, setVerInclui] = useState(false);
  const [agora, setAgora] = useState(() => Date.now());
  const poll = useRef<ReturnType<typeof setInterval> | null>(null);

  const escolhidos = bumps.filter((b) => marcados.has(b.slug));
  const total = priceCents + escolhidos.reduce((t, b) => t + b.priceCents, 0);

  useEffect(() => () => { if (poll.current) clearInterval(poll.current); }, []);
  useEffect(() => {
    if (!open) return;
    setAgora(Date.now());
    const t = setInterval(() => setAgora(Date.now()), 1000);
    const corpo = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { clearInterval(t); document.body.style.overflow = corpo; };
  }, [open]);

  function alternar(s: string) {
    const n = new Set(marcados);
    if (n.has(s)) n.delete(s); else n.add(s);
    setMarcados(n);
  }

  async function conferir(o: Order) {
    const s = await fetch(`/api/orders/${o.orderId}`).then((x) => x.json()).catch(() => null);
    if (s?.status === 'paid') {
      if (poll.current) clearInterval(poll.current);
      window.fbq?.('track', 'Purchase', { value: o.amountCents / 100, currency: 'BRL', content_name: productName }, { eventID: o.orderId });
      setStep('paid');
      return true;
    }
    return false;
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    const f = new FormData(e.currentTarget);
    if (!conta && !emailValido(String(f.get('email') || ''))) {
      setErr('Confira o seu e-mail: é nele que chega o acesso.');
      setBusy(false);
      return;
    }
    const params = new URLSearchParams(location.search);
    const utm = Object.fromEntries([...params].filter(([k]) => k.startsWith('utm_') || k === 'src'));
    try {
      const r = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug, bumps: escolhidos.map((b) => b.slug),
          name: conta ? defaultName ?? '' : f.get('name'), email: conta ? defaultEmail : f.get('email'), conta,
          utm, fbp: cookie('_fbp'), fbc: cookie('_fbc') || fbcFromUrl(), sourceUrl: location.href,
        }),
      });
      const j: Order & { error?: string } = await r.json();
      if (!r.ok) throw new Error(j.error || 'Algo deu errado');
      setOrder(j);
      setStep('pix');
      window.fbq?.('track', 'InitiateCheckout', { value: j.amountCents / 100, currency: 'BRL', content_name: productName }, { eventID: `ic-${j.orderId}` });
      poll.current = setInterval(() => { conferir(j); }, 5000);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    if (!order) return;
    await navigator.clipboard.writeText(order.copiaECola);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  async function jaPaguei() {
    if (!order) return;
    setAviso('Conferindo…');
    const ok = await conferir(order);
    if (!ok) setAviso('Ainda não apareceu aqui. O Pix costuma cair em poucos segundos: esta tela confere sozinha e libera assim que chegar.');
  }

  async function simulate() {
    if (order) await fetch(`/api/dev/pay/${order.orderId}`, { method: 'POST' });
  }

  const prazo = faltam(deadline, agora);
  const pix = faltam(order?.expiresAt, agora);
  const fechar = () => (step !== 'pix' || !pix) && setOpen(false);

  return (
    <>
      <button className={buttonClassName} onClick={() => setOpen(true)}>{label}</button>
      {open && createPortal(
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-tinta/60 backdrop-blur-[2px] sm:items-center sm:p-4" onClick={(e) => e.target === e.currentTarget && fechar()}>
          <div className="max-h-[94dvh] w-full max-w-[460px] overflow-auto rounded-t-[2rem] bg-creme font-corpo text-tinta shadow-[0_-12px_40px_-12px_rgb(47_58_47/0.5)] sm:rounded-[2rem]" role="dialog" aria-modal="true" aria-label="Pagamento">
            {prazo && step === 'form' && (
              <div className="sticky top-0 z-10 flex items-center justify-center gap-2 bg-roxo px-4 py-2.5 text-white">
                <span className="text-sm leading-tight text-white/90">{deadlineLabel}</span>
                <span className="shrink-0 rounded-lg bg-white/15 px-2 py-1 font-app text-lg leading-none tabular-nums text-sol">
                  {prazo.d > 0 && `${prazo.d}d `}{dd(prazo.h)}:{dd(prazo.m)}:{dd(prazo.s)}
                </span>
              </div>
            )}

            {step === 'form' && (
              <form onSubmit={submit}>
                <div className="flex items-center justify-between border-b border-areia bg-white px-5 py-2 text-xs text-tinta/70">
                  <span className="flex items-center gap-1.5 font-bold text-salvia-escura"><Lock size={13} />Compra 100% segura</span>
                  <button type="button" onClick={fechar} aria-label="Fechar" className="-mr-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-tinta/60 hover:bg-creme"><X size={18} /></button>
                </div>
                <div className="px-5 pt-4 pb-2">
                <div className="flex items-center gap-3 rounded-3xl bg-white p-3">
                  {image
                    ? <img src={image} alt="" className="h-16 w-16 shrink-0 rounded-2xl object-cover" />
                    : /troca|sem-tela/.test(slug)
                      ? <IconeApp size={56} className="shrink-0 rotate-[-6deg]" />
                      : <span className="flex h-14 w-14 shrink-0 rotate-[-6deg] items-center justify-center rounded-2xl bg-roxo font-app text-2xl text-sol" aria-hidden="true">{productName.charAt(0)}</span>}
                  <div className="min-w-0 flex-1">
                    <p className="m-0 font-app text-lg leading-tight">{productName}</p>
                    {seller && <p className="m-0 text-xs text-tinta/60">Por: {seller}</p>}
                    <p className="mt-0.5 mb-0 flex items-baseline gap-2"><span className="font-app text-lg text-roxo">{brl(priceCents)}</span><span className="text-xs text-tinta/60">pagamento único</span></p>
                  </div>
                </div>
                <p className="mt-2 mb-0 text-center text-xs text-tinta/60">{note ?? 'Produto digital · acesso no celular na hora em que o Pix cair'}</p>

                {inclui.length > 0 && (
                  <div className="mt-3 rounded-2xl bg-white px-4 py-3">
                    <button type="button" onClick={() => setVerInclui(!verInclui)} className="flex w-full cursor-pointer items-center justify-between border-0 bg-transparent p-0 font-app text-base text-tinta">
                      🎁 Você vai receber {inclui.length} itens <span className="text-sm text-roxo">{verInclui ? 'esconder' : 'ver tudo'}</span>
                    </button>
                    {verInclui && (
                      <ul className="mt-2 mb-0 space-y-1 p-0 text-[13px]">
                        {inclui.map((t) => <li key={t} className="flex list-none gap-1.5"><Check size={15} className="mt-0.5 shrink-0 text-agua" strokeWidth={3} />{t}</li>)}
                      </ul>
                    )}
                  </div>
                )}

                <p className="mt-5 mb-0 flex items-center gap-2 font-app text-base"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-roxo text-sm text-white">1</span>Seus dados</p>
                {conta ? (
                  <p className="mt-2 mb-0 rounded-2xl bg-white px-4 py-3 text-sm">Libera na sua conta <b className="break-all">{defaultEmail}</b></p>
                ) : (
                  <>
                    <label htmlFor="name" className={rotulo}>Seu nome</label>
                    <input className={campo} id="name" name="name" autoComplete="name" defaultValue={defaultName} required />
                    <label htmlFor="email" className={rotulo}>Seu melhor e-mail <span className="font-normal text-tinta/60">(o acesso chega nele)</span></label>
                    <EmailInput className={campo} defaultValue={defaultEmail} />
                  </>
                )}

                <p className="mt-5 mb-2 flex items-center gap-2 font-app text-base"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-roxo text-sm text-white">2</span>Forma de pagamento</p>
                <div className="flex items-center gap-3 rounded-2xl border-2 border-agua bg-white p-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-agua" aria-hidden="true"><span className="h-2.5 w-2.5 rounded-full bg-agua" /></span>
                  <PixLogo size={20} />
                  <span className="ml-auto text-right text-xs leading-tight text-tinta/70">Aprovação na hora<br />o acesso chega em segundos</span>
                </div>

                {bumps.length > 0 && (
                  <p className="mt-5 mb-2 flex items-center gap-2 font-app text-base"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-roxo text-sm text-white">3</span>Quer levar junto? <span className="font-corpo text-xs font-normal text-tinta/60">(opcional)</span></p>
                )}
                {bumps.map((b) => {
                  const on = marcados.has(b.slug);
                  return (
                    <label key={b.slug} className={`mb-2 block cursor-pointer overflow-hidden rounded-2xl border-2 transition ${on ? 'border-roxo bg-roxo/8' : 'border-dashed border-[#d0a400] bg-sol/20'}`}>
                      <input type="checkbox" className="sr-only" checked={on} onChange={() => alternar(b.slug)} />
                      <span className={`flex items-center gap-2 px-3 py-2 font-app text-sm ${on ? 'bg-roxo text-white' : 'bg-sol/60 text-[#3a2a00]'}`}>
                        <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${on ? 'border-white bg-white text-roxo' : 'border-[#3a2a00]/50 bg-white'}`} aria-hidden="true">{on && <Check size={14} strokeWidth={3} />}</span>
                        {on ? 'Adicionado ao seu pedido' : 'Sim, quero adicionar ao meu pedido'}
                      </span>
                      <span className="block p-3">
                        <span className="flex items-baseline justify-between gap-2">
                          <b className="font-app text-base font-medium leading-tight">{b.name}</b>
                          <span className="shrink-0 font-app text-roxo">+ {brl(b.priceCents)}</span>
                        </span>
                        {b.description && <span className="mt-0.5 block text-[13px] leading-snug text-tinta/75">{b.description}</span>}
                      </span>
                    </label>
                  );
                })}

                <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white p-3">
                  <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full bg-salvia font-app leading-none text-white"><ShieldCheck size={18} /><span className="mt-0.5 text-[10px]">30 dias</span></span>
                  <p className="m-0 text-[13px] leading-snug"><b>Garantia de 30 dias.</b> Se não fizer sentido pra vocês, responda o e-mail de acesso e o dinheiro volta inteiro.</p>
                </div>

                {err && <p className="mt-3 mb-0 rounded-xl bg-[#fde8e8] p-3 text-sm text-[#9b1c1c]" role="alert">{err}</p>}

                <p className="mt-4 mb-1 text-center text-[11px] leading-snug text-tinta/50">
                  Pix processado pela Efí S.A., instituição de pagamento autorizada pelo Banco Central.
                  Seus dados são usados só pra entregar o acesso. Ao pagar, você concorda com os{' '}
                  <a href="/termos" target="_blank" className="underline">Termos</a> e a{' '}
                  <a href="/privacidade" target="_blank" className="underline">Privacidade</a>.
                </p>
                </div>

                <div className="sticky bottom-0 border-t border-areia bg-creme/95 px-5 pt-3 pb-4 backdrop-blur">
                  <div className="mb-2 flex items-baseline justify-between">
                    <span className="text-sm text-tinta/75">{escolhidos.length ? `Total com ${escolhidos.length} ${escolhidos.length > 1 ? 'kits' : 'kit'}` : 'Total'}</span>
                    <span className="font-app text-2xl tabular-nums text-roxo">{brl(total)}</span>
                  </div>
                  <button className={botao} disabled={busy}>{busy ? 'Gerando Pix…' : `Pagar ${brl(total)} com Pix`}</button>
                  <div className="mt-2.5 flex items-center justify-center gap-3 text-xs text-tinta/70">
                    <PixLogo size={16} />
                    <span className="flex items-center gap-1"><Lock size={13} />Seguro</span>
                    <span className="flex items-center gap-1"><ShieldCheck size={13} />30 dias de garantia</span>
                  </div>
                </div>
              </form>
            )}

            {step === 'pix' && order && !pix && order.expiresAt && (
              <div className="p-6 pb-8 text-center">
                <h2 className="mt-0 mb-1 font-app text-2xl font-medium">Esse Pix expirou</h2>
                <p className="mt-0 text-tinta/80">O código vale 10 minutos. Se você já pagou, aguarde: a confirmação chega sozinha. Se não, gere um novo.</p>
                <button className={`${botao} mt-4`} onClick={() => { if (poll.current) clearInterval(poll.current); setOrder(null); setAviso(''); setStep('form'); }}>Gerar novo Pix</button>
                <button className="mt-3 w-full cursor-pointer rounded-2xl border-2 border-tinta bg-white py-3 font-app text-lg text-tinta" onClick={jaPaguei}>Já paguei</button>
                {aviso && <p className="mb-0 text-sm text-tinta/75" aria-live="polite">{aviso}</p>}
              </div>
            )}

            {step === 'pix' && order && (pix || !order.expiresAt) && (
              <div className="p-5 pb-7 text-center">
                {pix && (
                  <div className="-mx-5 -mt-5 mb-5 bg-roxo px-5 py-3 text-white">
                    <p className="m-0 text-sm text-white/85">Seu Pix expira em</p>
                    <p className="m-0 font-app text-3xl tabular-nums text-sol">{dd(pix.m)}:{dd(pix.s)}</p>
                  </div>
                )}
                <PixLogo size={30} className="mx-auto" />
                <h2 className="mt-3 mb-1 font-app text-2xl font-medium">Falta só o Pix</h2>
                <p className="m-0">Pague <b className="font-app text-xl text-roxo">{brl(order.amountCents)}</b> e o acesso libera sozinho.</p>

                <button className={`${botao} mt-5`} onClick={copy}>{copied ? <><Check size={20} />Copiado! Cole no app do banco</> : <><Copy size={20} />Copiar código Pix</>}</button>
                <ol className="mx-auto mt-4 mb-0 space-y-1 p-0 text-center text-sm text-tinta/80">
                  {['Abra o app do seu banco', 'Vá em Pix > Pix Copia e Cola', 'Cole o código e confirme'].map((t, i) => (
                    <li key={t} className="list-none"><b className="text-roxo">{i + 1}.</b> {t}</li>
                  ))}
                </ol>
                <div className="mt-4 rounded-2xl border-2 border-dashed border-areia bg-white p-3 text-left font-mono text-xs break-all text-tinta/80">{order.copiaECola}</div>
                {order.qrImage && (
                  <>
                    {/* No computador o QR aparece direto; no celular fica a um toque. */}
                    <div className="mt-4 hidden sm:block">
                      <p className="m-0 text-sm text-tinta/75">Ou aponte a câmera do celular:</p>
                      <img src={order.qrImage} alt="QR Code do Pix" width={200} height={200} className="mx-auto mt-2 rounded-xl bg-white p-2" />
                    </div>
                    <details className="mt-3 sm:hidden">
                      <summary className="mx-auto inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-roxo/40 px-3 py-2 text-sm font-bold text-roxo"><QrCode size={18} />Mostrar QR Code</summary>
                      <img src={order.qrImage} alt="QR Code do Pix" width={200} height={200} className="mx-auto mt-3 rounded-xl bg-white p-2" />
                    </details>
                  </>
                )}
                <button className="mt-5 w-full cursor-pointer rounded-2xl border-2 border-tinta bg-white py-3 font-app text-lg text-tinta" onClick={jaPaguei}>Já paguei</button>
                {aviso && <p className="mb-0 text-sm text-tinta/75" aria-live="polite">{aviso}</p>}
                <p className="mb-0 text-xs text-tinta/60">Esta tela confirma sozinha quando o pagamento cair. Não feche.</p>
                {order.mock && <button className="mt-3 cursor-pointer rounded-xl border-0 bg-tinta/60 px-4 py-2 text-sm text-white" onClick={simulate}>[teste] simular pagamento</button>}
              </div>
            )}

            {step === 'paid' && (
              <div className="p-6 pb-8 text-center">
                <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-sol text-[#3a2a00]"><Check size={40} strokeWidth={3} /></span>
                <h2 className="mt-4 mb-1 font-app text-3xl font-medium">Pagamento confirmado!</h2>
                {ofertaNaTela ? (
                  <p className="mt-0 text-tinta/80">Mandamos o acesso pro seu e-mail. Antes de entrar, uma oferta só pra quem acabou de comprar:</p>
                ) : (
                  <p className="mt-0 text-tinta/80">Mandamos o acesso pro seu e-mail. Você também pode entrar agora:</p>
                )}
                {ofertaNaTela && order && <PosCompra orderId={order.orderId} onFim={() => setOfertaNaTela(false)} />}
                {/* O botão de entrar só aparece depois que ela compra ou recusa a oferta. Quem acabou de pagar entra direto, sem código (uma vez, na primeira hora). */}
                {!ofertaNaTela && <a className={`${botao} mt-4 no-underline`} href={conta || !order ? paidHref : `/api/orders/${order.orderId}/entrar`}>{paidLabel}</a>}
              </div>
            )}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
