/** Ícone do Troca a Tela: ímã roxo com estrela na porta da geladeira. O mesmo do celular e da aba. */
export default function IconeApp({ size = 36, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden="true">
      <rect width="100" height="100" rx="22" fill="#A9DCCB" />
      <rect x="1.5" y="1.5" width="97" height="97" rx="20.5" fill="none" stroke="#6FB9A2" strokeWidth="3" />
      <circle cx="50" cy="53" r="32" fill="#4E33B8" />
      <circle cx="50" cy="50" r="32" fill="#6C4CE0" />
      <ellipse cx="38" cy="36" rx="11" ry="6" fill="#ffffff" fillOpacity=".3" transform="rotate(-25 38 36)" />
      <path d="M50 30 L56 44 L71 45 L59 55 L63 70 L50 62 L37 70 L41 55 L29 45 L44 44 Z" fill="#FFD23F" stroke="#FFD23F" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}
