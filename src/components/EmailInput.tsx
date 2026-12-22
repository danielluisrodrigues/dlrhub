'use client';
import { useState } from 'react';

const DOMINIOS = ['gmail.com', 'hotmail.com', 'outlook.com', 'icloud.com', 'yahoo.com.br', 'live.com', 'bol.com.br', 'uol.com.br'];

/** Erros de digitação comuns -> domínio certo. */
const TROCAS: Record<string, string> = {
  'gmal.com': 'gmail.com', 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.con': 'gmail.com',
  'gmail.com.br': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail': 'gmail.com', 'hotmal.com': 'hotmail.com', 'hotmai.com': 'hotmail.com',
  'hotmail.con': 'hotmail.com', 'hotmail': 'hotmail.com', 'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com', 'outlook': 'outlook.com',
  'yahoo.com': 'yahoo.com.br', 'yaho.com.br': 'yahoo.com.br', 'icloud.con': 'icloud.com',
};

export const emailValido = (e: string) => /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-z]{2,}$/i.test(e.trim());

/** Campo de e-mail com sugestões de domínio ao digitar "@" e correção de erros comuns. */
export default function EmailInput({ className, defaultValue = '' }: { className: string; defaultValue?: string }) {
  const [valor, setValor] = useState(defaultValue);
  const [tocado, setTocado] = useState(false);

  const limpo = valor.trim().toLowerCase();
  const arroba = limpo.indexOf('@');
  const usuario = arroba > 0 ? limpo.slice(0, arroba) : '';
  const depois = arroba > 0 ? limpo.slice(arroba + 1) : '';
  const sugestoes = arroba > 0 && !DOMINIOS.includes(depois) ? DOMINIOS.filter((d) => d.startsWith(depois)).slice(0, 4) : [];
  const correcao = usuario && TROCAS[depois] ? `${usuario}@${TROCAS[depois]}` : null;
  const ok = emailValido(limpo);
  const erro = tocado && limpo && !ok ? 'Confira o e-mail: precisa ter @ e terminar com algo como .com' : '';

  return (
    <div>
      <input
        className={`${className} ${erro ? '!border-[#c0392b]' : ok ? '!border-agua' : ''}`}
        id="email" name="email" type="email" autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false}
        value={valor} required
        onChange={(e) => setValor(e.target.value.replace(/\s/g, ''))}
        onBlur={() => setTocado(true)}
        onInvalid={(e) => { e.preventDefault(); setTocado(true); }}
        aria-invalid={!!erro} aria-describedby="email-ajuda"
      />
      <div id="email-ajuda" aria-live="polite">
        {sugestoes.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {sugestoes.map((d) => (
              <button
                key={d} type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => { setValor(`${usuario}@${d}`); setTocado(true); }}
                className="cursor-pointer rounded-full border-2 border-roxo/30 bg-white px-3 py-1.5 font-corpo text-sm text-roxo active:scale-95"
              >
                @{d}
              </button>
            ))}
          </div>
        )}
        {correcao && (
          <button type="button" onClick={() => setValor(correcao)} className="mt-2 cursor-pointer border-0 bg-transparent p-0 text-left font-corpo text-sm text-roxo underline">
            Você quis dizer <b>{correcao}</b>?
          </button>
        )}
        {erro && !correcao && <p className="mt-1.5 mb-0 font-corpo text-sm text-[#c0392b]">{erro}</p>}
      </div>
    </div>
  );
}
