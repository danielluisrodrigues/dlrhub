/** Benefícios de cada extra, mostrados na roleta, no pós-compra e na landing. */
export type Beneficio = { icone: string; nome: string; frase: string; itens: string[] };

export const BENEFICIOS: Record<string, Beneficio> = {
  'sem-tela-extra-sono': {
    icone: '🌙', nome: 'Rotina do Sono Tranquilo',
    frase: 'Pra hora de dormir parar de ser briga.',
    itens: ['Ritual da noite e plano de 7 noites, uma mudança por noite', '12 brincadeiras calmas de 5 a 10 minutos pra antes de dormir', 'Frases prontas e o que fazer quando ela levanta da cama'],
  },
  'troca-kit-rotina': {
    icone: '🗓️', nome: 'Kit Rotina Visual',
    frase: 'Pra desligar a tela sem birra.',
    itens: ['Rotina visual feita à mão, com figuras que a criança entende', 'Combinados da tela que a família assina junto', 'Frases pra desligar sem briga e o cantinho da calma'],
  },
  'troca-kit-socorro': {
    icone: '🚨', nome: 'Kit Socorro 5 Minutos',
    frase: 'Pra fila, carro e consultório, sem entregar o celular.',
    itens: ['15 brincadeiras de 5 minutos sem material nenhum', 'Separadas por lugar: fila, carro, consultório, restaurante', 'Dica pra 2–3 anos e pra 4–5 anos em cada uma'],
  },
};
