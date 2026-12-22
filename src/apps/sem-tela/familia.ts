/** Perfil das crianças do Troca a Tela (até 3 irmãos no mesmo acesso). */
export type Crianca = { nome: string; idade: 2 | 3 | 4 | 5 };

export const MAX_CRIANCAS = 3;

export function limparCriancas(v: unknown): Crianca[] {
  if (!Array.isArray(v)) return [];
  return v
    .map((c) => ({
      nome: String(c?.nome ?? '').replace(/\s+/g, ' ').trim().slice(0, 24),
      idade: Math.min(5, Math.max(2, Math.round(Number(c?.idade) || 3))) as Crianca['idade'],
    }))
    .filter((c) => c.nome)
    .slice(0, MAX_CRIANCAS);
}

/** "Maria", "Maria e João", "Maria, João e Ana". */
export function juntarNomes(cs: Crianca[]): string {
  const n = cs.map((c) => c.nome);
  if (n.length <= 1) return n[0] ?? '';
  return `${n.slice(0, -1).join(', ')} e ${n[n.length - 1]}`;
}

/** Faixa da dica por idade usada nas fichas. */
export const faixa = (idade: number): 'menores' | 'maiores' => (idade <= 3 ? 'menores' : 'maiores');
