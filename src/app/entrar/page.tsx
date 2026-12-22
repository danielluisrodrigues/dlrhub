'use client';
import { useEffect, useRef, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase/browser';
import IconeApp from '@/components/IconeApp';

/** Login sem senha: código no e-mail da compra (ou o link do mesmo e-mail). */
export default function Entrar() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [wait, setWait] = useState(0);
  const [podeColar, setPodeColar] = useState(false);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (new URLSearchParams(location.search).get('erro') === 'link') setErr('Esse link venceu ou já foi usado. Peça um código novo aqui embaixo.');
    try { const e = localStorage.getItem('ultimo-email'); if (e) setEmail(e); } catch {}
    setPodeColar(!!navigator.clipboard?.readText);
  }, []);
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    setBusy(true);
    setErr('');
    // O código sai pelo nosso servidor (Resend), não pelo e-mail do Supabase.
    const r = await fetch('/api/entrar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy(false);
    if (!r?.ok) {
      setErr(j?.error || 'Não deu pra enviar. Confira a internet e tente de novo.');
      return;
    }
    try { localStorage.setItem('ultimo-email', email.trim().toLowerCase()); } catch {}
    setSent(true);
    setWait(60);
    setTimeout(() => codeRef.current?.focus(), 50);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    const { error } = await supabaseBrowser().auth.verifyOtp({ email: email.trim().toLowerCase(), token: code.trim(), type: 'email' });
    setBusy(false);
    if (error) setErr('Código errado ou vencido. Use o código do último e-mail que chegou.');
    else location.href = '/sem-tela';
  }

  const input = 'mt-1.5 w-full rounded-2xl border-2 border-areia bg-white px-4 py-3.5 font-corpo text-lg text-tinta outline-none transition focus:border-roxo';
  const btn = 'mt-4 w-full cursor-pointer rounded-2xl border-b-4 border-[#4a32a8] bg-roxo py-3.5 font-app text-lg text-white transition active:translate-y-0.5 active:border-b-2 disabled:opacity-60';

  return (
    <main className="flex min-h-dvh items-center justify-center bg-creme px-5 py-10 font-app text-tinta">
      <div className="w-full max-w-sm">
        <IconeApp size={80} className="mx-auto mb-6 block rotate-[-6deg]" />
        <h1 className="m-0 text-center text-3xl font-medium">{sent ? 'Olha seu e-mail' : 'Entrar no app'}</h1>
        <p className="mt-2 mb-7 text-center font-corpo text-tinta/70">
          {sent ? <>Mandamos um código para <b className="text-tinta">{email}</b>. Digite ele aqui ou toque no link do e-mail.</> : 'Use o mesmo e-mail da compra. Não precisa de senha.'}
        </p>

        {!sent ? (
          <form onSubmit={send}>
            <label htmlFor="email" className="font-corpo text-sm font-bold">Seu e-mail</label>
            <input id="email" type="email" autoComplete="email" inputMode="email" placeholder="voce@gmail.com" className={input} value={email} onChange={(e) => setEmail(e.target.value)} required />
            <button className={btn} disabled={busy}>{busy ? 'Enviando…' : 'Receber código'}</button>
          </form>
        ) : (
          <form onSubmit={verify}>
            <label htmlFor="code" className="font-corpo text-sm font-bold">Código</label>
            <input
              id="code" ref={codeRef} inputMode="numeric" autoComplete="one-time-code" maxLength={8} placeholder="código"
              className={`${input} text-center text-3xl tracking-[.4em]`}
              value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} required
            />
            <button className={btn} disabled={busy || code.length < 6}>{busy ? 'Conferindo…' : 'Entrar'}</button>
            {podeColar && (
              <button type="button" className="mt-2 w-full cursor-pointer rounded-2xl border-0 bg-transparent py-2 font-corpo text-sm text-roxo underline"
                onClick={async () => { const t = (await navigator.clipboard.readText().catch(() => '')).replace(/\D/g, '').slice(0, 8); if (t) setCode(t); }}>
                Colar o código copiado
              </button>
            )}
            <div className="mt-5 flex justify-between font-corpo text-sm">
              <button type="button" className="cursor-pointer underline opacity-70" onClick={() => { setSent(false); setCode(''); setErr(''); }}>Trocar e-mail</button>
              <button type="button" className="cursor-pointer underline opacity-70 disabled:no-underline disabled:opacity-40" disabled={wait > 0 || busy} onClick={() => send()}>
                {wait > 0 ? `Reenviar em ${wait}s` : 'Reenviar código'}
              </button>
            </div>
            {/gmail\.com$/.test(email.trim().toLowerCase()) && (
              <a href="https://mail.google.com/mail/u/0/#inbox" target="_blank" rel="noreferrer" className="mt-4 block rounded-2xl border-2 border-roxo py-3 text-center font-app text-roxo no-underline">Abrir o Gmail</a>
            )}
            <p className="mt-5 rounded-2xl bg-sol/25 p-3 text-center font-corpo text-sm">O código também aparece no <b>assunto</b> do e-mail. Não chegou? Olhe em Promoções e no Spam.</p>
          </form>
        )}
        {err && <p className="mt-4 rounded-2xl bg-rosa/15 p-3 text-center font-corpo text-sm text-[#a0285a]">{err}</p>}
      </div>
    </main>
  );
}
