/* Peças da landing "porta da geladeira": ímãs, letras de ímã, papéis e desenhos de giz. */

const CORES_IMA = ['#E0412F', '#FFC21A', '#2F6FE0', '#2FA35B', '#6C4CE0', '#FF8A1F'];
const ESCURAS = ['#9E2418', '#B98400', '#1C4399', '#1D6E3C', '#4227A0', '#B85A0B'];

/** Ímã redondo de plástico (só decoração). */
export function Ima({ cor = 0, className = '' }: { cor?: number; className?: string }) {
  const c = CORES_IMA[cor % CORES_IMA.length];
  const e = ESCURAS[cor % ESCURAS.length];
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute z-10 block h-7 w-7 rounded-full ${className}`}
      style={{
        background: `radial-gradient(circle at 35% 30%, #ffffffcc 0 12%, ${c} 34%, ${e} 100%)`,
        boxShadow: '0 4px 6px -1px rgb(20 40 34 / 0.45), 0 1px 2px rgb(20 40 34 / 0.35)',
      }}
    />
  );
}

/** Palavra escrita com letras de ímã coloridas. */
export function Letras({ texto, className = '' }: { texto: string; className?: string }) {
  const giro = [-6, 4, -2, 7, -4, 2, -7, 5, -3, 6];
  let k = 0;
  return (
    <span className={`inline-flex flex-wrap items-end gap-x-[0.04em] font-app font-semibold leading-none ${className}`} aria-label={texto} role="img">
      {texto.split('').map((ch, i) => {
        if (ch === ' ') return <span key={i} className="w-[0.35em]" />;
        const n = k++;
        return (
          <span
            key={i}
            aria-hidden="true"
            className="inline-block"
            style={{
              color: CORES_IMA[n % CORES_IMA.length],
              transform: `rotate(${giro[n % giro.length]}deg) translateY(${(n % 3) - 1}px)`,
              textShadow: `0 1px 0 ${ESCURAS[n % ESCURAS.length]}, 0 2px 0 ${ESCURAS[n % ESCURAS.length]}, 0 5px 6px rgb(20 40 34 / 0.35)`,
            }}
          >
            {ch}
          </span>
        );
      })}
    </span>
  );
}

const sombraPapel = 'shadow-[0_14px_24px_-14px_rgb(20_50_40/0.55),0_2px_4px_-1px_rgb(20_50_40/0.18)]';

/** Folha de bloquinho pautado, presa por um ímã. */
export function Bilhete({ children, className = '', cor = 0, giro = 0 }: { children: React.ReactNode; className?: string; cor?: number; giro?: number }) {
  return (
    <div className={`relative ${className}`} style={{ transform: `rotate(${giro}deg)` }}>
      <Ima cor={cor} className="-top-3 left-1/2 -translate-x-1/2" />
      <div
        className={`relative bg-papel pt-7 pr-5 pb-6 pl-12 text-caneta ${sombraPapel}`}
        style={{
          backgroundImage:
            'linear-gradient(90deg, transparent 2.1rem, rgb(217 54 43 / 0.35) 2.1rem, rgb(217 54 43 / 0.35) calc(2.1rem + 1px), transparent calc(2.1rem + 1px)), repeating-linear-gradient(transparent 0 calc(2rem - 1px), rgb(35 64 142 / 0.16) calc(2rem - 1px) 2rem)',
          backgroundPosition: '0 0, 0 1.5rem',
        }}
      >
        {children}
      </div>
    </div>
  );
}

/** Ficha pautada (estilo ficha de receita), com a linha vermelha do topo. */
export function Ficha({ children, className = '', cor = 0, giro = 0 }: { children: React.ReactNode; className?: string; cor?: number; giro?: number }) {
  return (
    <div className={`relative ${className}`} style={{ transform: `rotate(${giro}deg)` }}>
      <Ima cor={cor} className="-top-3 left-6" />
      <div className={`relative bg-papel ${sombraPapel}`}>
        {children}
      </div>
    </div>
  );
}

/** Post-it amarelo. */
export function PostIt({ children, className = '', giro = -2 }: { children: React.ReactNode; className?: string; giro?: number }) {
  return (
    <div
      className={`relative bg-[#FFE873] p-4 font-mao text-[1.15rem] leading-snug text-[#3a3000] shadow-[0_12px_16px_-12px_rgb(60_50_0/0.6)] ${className}`}
      style={{ transform: `rotate(${giro}deg)` }}
    >
      {children}
    </div>
  );
}

/** Círculo de caneta vermelha em volta de uma palavra. */
export function Circulado({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative inline-block whitespace-nowrap">
      <svg aria-hidden="true" viewBox="0 0 200 70" preserveAspectRatio="none" className="pointer-events-none absolute -left-[0.18em] -top-[0.16em] h-[calc(100%+0.32em)] w-[calc(100%+0.36em)] overflow-visible">
        <path d="M18 40 C 10 12, 120 2, 178 18 C 205 28, 196 58, 120 64 C 60 69, 6 60, 12 36 C 16 22, 60 10, 96 8" fill="none" stroke="#D9362B" strokeWidth="4.5" strokeLinecap="round" />
      </svg>
      <span className="relative">{children}</span>
    </span>
  );
}

/* --- Desenhos de giz de cera (ilustrativos) --- */

function Giz({ id }: { id: string }) {
  return (
    <defs>
      <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="ruido" />
        <feDisplacementMap in="SourceGraphic" in2="ruido" scale="2.6" result="tremido" />
        <feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="1" seed="8" result="grao" />
        <feColorMatrix in="grao" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.5" result="falhas" />
        <feComposite in="tremido" in2="falhas" operator="in" />
      </filter>
    </defs>
  );
}

const traco = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

/** Criança, mãe e o caminho de fita no chão. */
export function DesenhoCasa({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 240" className={className} role="img" aria-label="Desenho ilustrativo de uma criança e a mãe brincando">
      <Giz id="giz-casa" />
      <g filter="url(#giz-casa)" {...traco}>
        <circle cx="270" cy="40" r="20" stroke="#FFC21A" strokeWidth="7" />
        <path d="M270 6v-2M300 40h3M294 16l3-3M246 16l-3-3" stroke="#FFC21A" strokeWidth="5" />
        <path d="M12 200 C 60 186, 90 214, 140 196 S 230 186, 306 204" stroke="#2F6FE0" strokeWidth="9" strokeDasharray="22 12" />
        <circle cx="96" cy="78" r="22" stroke="#6b3e1e" strokeWidth="5" />
        <path d="M86 74h2M104 74h2M88 88 q8 7 16 0" stroke="#2b2b2b" strokeWidth="4" />
        <path d="M74 72 q0-30 24-30 q24 0 22 28" stroke="#6b3e1e" strokeWidth="6" />
        <path d="M96 100 L70 176 L124 176 Z" stroke="#E0412F" strokeWidth="7" />
        <path d="M84 120 L50 106M110 120 L150 140" stroke="#E7A07A" strokeWidth="6" />
        <path d="M84 176 l-4 24M108 176 l6 22" stroke="#E7A07A" strokeWidth="6" />
        <circle cx="196" cy="128" r="15" stroke="#6b3e1e" strokeWidth="5" />
        <path d="M190 126h1M201 126h1M190 135 q6 5 12 0" stroke="#2b2b2b" strokeWidth="3.5" />
        <path d="M196 144 v32M196 152 L170 140M196 152 l20 -10M196 176 l-10 22M196 176 l10 22" stroke="#2FA35B" strokeWidth="6" />
        <path d="M150 140 q10 4 20 0" stroke="#E7A07A" strokeWidth="5" />
      </g>
    </svg>
  );
}

/** Dia 1, brincadeira 1: caça às cores com um cesto. */
export function DesenhoCaca({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Desenho ilustrativo da caça às cores">
      <Giz id="giz-caca" />
      <g filter="url(#giz-caca)" {...traco}>
        <circle cx="70" cy="58" r="20" stroke="#6b3e1e" strokeWidth="5" />
        <path d="M62 56h1M78 56h1M63 66 q7 6 14 0" stroke="#2b2b2b" strokeWidth="3.5" />
        <path d="M70 78 v60M70 92 l-26 22M70 92 l34 18M70 138 l-14 34M70 138 l14 34" stroke="#2F6FE0" strokeWidth="6" />
        <path d="M100 112 h62 l-8 42 h-46 Z" stroke="#B98400" strokeWidth="6" />
        <path d="M104 126 h54M106 140 h50" stroke="#B98400" strokeWidth="3" />
        <circle cx="122" cy="104" r="9" stroke="#E0412F" strokeWidth="6" />
        <path d="M138 96 h14 v14 h-14 Z" stroke="#2F6FE0" strokeWidth="5" />
        <path d="M210 60 q14-16 28 0 q-14 16-28 0Z" stroke="#FFC21A" strokeWidth="6" />
        <circle cx="262" cy="118" r="13" stroke="#2FA35B" strokeWidth="6" />
        <path d="M216 150 h26 v20 h-26 Z" stroke="#E0412F" strokeWidth="5" />
        <path d="M196 40 l6-8M250 92 l8-6M290 150 l8 2" stroke="#6C4CE0" strokeWidth="4" />
      </g>
    </svg>
  );
}

/** Dia 1, brincadeira 2: pintura com água no chão. */
export function DesenhoAgua({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Desenho ilustrativo da pintura com água">
      <Giz id="giz-agua" />
      <g filter="url(#giz-agua)" {...traco}>
        <circle cx="86" cy="52" r="20" stroke="#6b3e1e" strokeWidth="5" />
        <path d="M78 50h1M94 50h1M79 60 q7 6 14 0" stroke="#2b2b2b" strokeWidth="3.5" />
        <path d="M86 72 L64 140 L110 140 Z" stroke="#FF8A1F" strokeWidth="6" />
        <path d="M80 92 l-30 20M94 92 l40 26" stroke="#E7A07A" strokeWidth="6" />
        <path d="M132 116 l26 26" stroke="#8a5a2b" strokeWidth="7" />
        <path d="M156 140 l8 8" stroke="#2b2b2b" strokeWidth="9" />
        <path d="M76 140 l-6 30M100 140 l6 30" stroke="#E7A07A" strokeWidth="6" />
        <path d="M176 160 c 20-18, 40 10, 60-8 s 40 10, 66-6" stroke="#2F6FE0" strokeWidth="8" opacity="0.75" />
        <path d="M186 182 c 24-14, 44 8, 70-4" stroke="#2F6FE0" strokeWidth="7" opacity="0.55" />
        <path d="M230 70 h44 l-6 44 h-32 Z" stroke="#6C4CE0" strokeWidth="6" />
        <path d="M236 84 c 10 6, 22-6, 32 0" stroke="#2F6FE0" strokeWidth="5" />
        <path d="M226 70 q26-30 52 0" stroke="#6C4CE0" strokeWidth="4" />
      </g>
    </svg>
  );
}

/** Dia 1, brincadeira 3: separar por cor em potes. */
export function DesenhoPotes({ className = '' }: { className?: string }) {
  const potes: [number, string][] = [[40, '#E0412F'], [130, '#2F6FE0'], [220, '#FFC21A']];
  return (
    <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Desenho ilustrativo de separar por cor">
      <Giz id="giz-potes" />
      <g filter="url(#giz-potes)" {...traco}>
        {potes.map(([x, c]) => (
          <g key={x}>
            <path d={`M${x} 110 h60 l-8 64 h-44 Z`} stroke={c} strokeWidth="6" />
            <circle cx={x + 18} cy={x === 130 ? 96 : 100} r="8" stroke={c} strokeWidth="6" />
            <circle cx={x + 40} cy="92" r="8" stroke={c} strokeWidth="6" />
          </g>
        ))}
        <circle cx="150" cy="40" r="8" stroke="#E0412F" strokeWidth="6" />
        <circle cx="178" cy="30" r="8" stroke="#FFC21A" strokeWidth="6" />
        <circle cx="122" cy="26" r="8" stroke="#2F6FE0" strokeWidth="6" />
        <path d="M260 34 q20 4 30 24 M262 34 l-6 -14 M270 34 l-2 -16 M278 36 l4 -14" stroke="#E7A07A" strokeWidth="6" />
      </g>
    </svg>
  );
}
