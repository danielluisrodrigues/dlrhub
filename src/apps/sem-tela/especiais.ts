import type { Atividade } from './atividades';

/**
 * Brincadeiras de presente por data. Cada pacote aparece no app só entre `de` e `ate`
 * (datas no horário de Brasília). Pra adicionar um novo, copie um bloco.
 */
export type Especial = { id: string; nome: string; icone: string; de: string; ate: string; atividades: Atividade[] };

export const ESPECIAIS: Especial[] = [
  {
    id: 'ferias-verao-2027', nome: 'Férias de verão', icone: '☀️', de: '2026-12-15', ate: '2027-01-31',
    atividades: [
      {
        titulo: 'Lava-jato de brinquedos', minutos: 20, preparo: 3, bagunca: 2, semImpressora: true, campo: 'corpo',
        desenvolve: 'Coordenação das mãos, cuidado com as próprias coisas e muita refrescância no calor.',
        materiais: ['Bacia com água', 'Bucha ou esponja', 'Um pouco de sabão neutro', 'Carrinhos e bonecos de plástico', 'Pano velho pra secar'],
        passos: [
          'Coloque a bacia no quintal, na área ou no box do banheiro.',
          'Anuncie: "o lava-jato abriu e os brinquedos estão sujos da viagem".',
          'A criança ensaboa, enxágua e seca cada brinquedo.',
          'No fim, enfileirem os brinquedos limpos pra "secar no sol".',
        ],
        menores: 'Use só 2 ou 3 brinquedos grandes e pouca água. O divertido é esfregar.',
        maiores: 'Deixe ela "cobrar" a lavagem com tampinhas de papel e organizar a fila de clientes.',
        seNaoQuiser: 'Lave você um brinquedo, bem devagar, narrando. Quase sempre ela pede a bucha.',
        conversa: ['Qual estava mais sujo?', 'Onde será que esse carrinho passeou?', 'Como a gente seca sem toalha?'],
        seguranca: 'Criança perto de água sempre com um adulto do lado, mesmo numa bacia rasa. Esvazie a bacia logo que terminar.',
        situacoes: ['fora', 'energia'],
      },
      {
        titulo: 'Picolé de fruta feito em casa', minutos: 15, preparo: 5, bagunca: 2, semImpressora: true, campo: 'espacos',
        desenvolve: 'Noção de transformação (líquido vira gelo), espera e autonomia na cozinha.',
        materiais: ['Frutas maduras (manga, banana, morango)', 'Liquidificador ou garfo pra amassar', 'Copinhos descartáveis ou forminhas', 'Palitos de picolé ou colheres'],
        passos: [
          'Você corta as frutas. A criança coloca os pedaços no liquidificador ou amassa com o garfo.',
          'Ela ajuda a despejar nos copinhos (com sua mão segurando junto).',
          'Coloquem o palito e levem ao congelador.',
          'Combinem de conferir juntos depois do almoço: "já virou picolé?".',
        ],
        menores: 'Deixe ela só amassar a banana com o garfo e escolher a cor do copinho.',
        maiores: 'Ela pode contar quantos copinhos encher e fazer uma etiqueta com o nome de cada sabor.',
        seNaoQuiser: 'Faça um copinho só pra ela provar o creme antes de congelar. A curiosidade puxa o resto.',
        conversa: ['O que acontece com a água no congelador?', 'Qual cor vai ficar o de morango?', 'Quanto tempo será que demora?'],
        seguranca: 'Faca e liquidificador ficam só com o adulto. Pra menores de 4 anos, sirva o picolé em pedaços pequenos ou na colher.',
        situacoes: ['cozinha', 'rapida'],
      },
    ],
  },
  {
    id: 'carnaval-2027', nome: 'Carnaval', icone: '🎭', de: '2027-02-01', ate: '2027-02-10',
    atividades: [
      {
        titulo: 'Bloquinho na sala', minutos: 15, preparo: 2, bagunca: 1, semImpressora: true, campo: 'tracos',
        desenvolve: 'Ritmo, coordenação do corpo e gasto de energia sem sair de casa.',
        materiais: ['Panelas e colheres de pau', 'Pote com arroz bem fechado (chocalho)', 'Lenço ou pano colorido', 'Música de marchinha no rádio ou na caixinha'],
        passos: [
          'Montem os instrumentos: panela vira tambor, pote vira chocalho.',
          'Escolham o nome do bloco (vale qualquer nome engraçado).',
          'Coloquem a música e desfilem pela casa batendo no ritmo.',
          'A cada parada, quem está na frente escolhe um passo de dança novo.',
        ],
        menores: 'Um instrumento só e o desfile em volta da mesa já basta.',
        maiores: 'Brinquem de "estátua do bloquinho": quando a música para, todo mundo congela.',
        seNaoQuiser: 'Comece a batucar sozinho a música preferida dela. É difícil resistir.',
        conversa: ['Qual instrumento faz o som mais alto?', 'Como a gente bate devagar? E rápido?', 'Que fantasia você queria usar?'],
        seguranca: 'Feche bem o pote do chocalho com fita: grãos crus não são pra menores de 3 anos chegarem perto.',
        situacoes: ['energia', 'chuva'],
      },
      {
        titulo: 'Máscara de prato de papel', minutos: 20, preparo: 5, bagunca: 2, semImpressora: true, campo: 'tracos',
        desenvolve: 'Criatividade, uso de cores e reconhecimento de emoções no rosto.',
        materiais: ['Prato de papel', 'Lápis de cor ou giz de cera', 'Cola e papel colorido picado', 'Barbante ou elástico largo', 'Tesoura (só adulto)'],
        passos: [
          'Você recorta os buracos dos olhos no prato.',
          'A criança pinta e cola papel picado como quiser.',
          'Você prende o barbante nas laterais.',
          'Desfile das máscaras: cada um faz a voz do personagem.',
        ],
        menores: 'Deixe ela só pintar e colar. A máscara pode ser segurada com um palito colado embaixo.',
        maiores: 'Proponha um tema: bicho, super-herói ou "máscara de alegria".',
        seNaoQuiser: 'Faça a sua máscara primeiro e peça ajuda pra escolher as cores.',
        conversa: ['Que bicho é a sua máscara?', 'Ela está feliz ou brava?', 'Como seria a voz dela?'],
        seguranca: 'Tesoura só com o adulto. Use barbante folgado e tire a máscara se incomodar no pescoço.',
        situacoes: ['limpa', 'chuva'],
      },
    ],
  },
  {
    id: 'pascoa-2027', nome: 'Páscoa', icone: '🐣', de: '2027-03-15', ate: '2027-03-28',
    atividades: [
      {
        titulo: 'Caça aos ovos de papel', minutos: 15, preparo: 5, bagunca: 1, semImpressora: true, campo: 'espacos',
        desenvolve: 'Atenção, noção de lugar (em cima, embaixo, atrás) e contagem.',
        materiais: ['Papel colorido ou folha comum pintada', 'Tesoura (só adulto)', 'Uma cestinha ou sacola'],
        passos: [
          'Recorte de 6 a 10 ovos de papel e pinte junto com a criança.',
          'Ela tapa os olhos enquanto você esconde os ovos pela sala.',
          'Dê dicas: "tem um atrás de algo macio".',
          'No fim, contem os ovos da cesta e invertam: ela esconde pra você.',
        ],
        menores: 'Esconda à vista, em lugares baixos, e use poucas peças.',
        maiores: 'Escreva um número em cada ovo e peça pra ela achar na ordem.',
        seNaoQuiser: 'Esconda o primeiro ovo dentro do sapato dela. A surpresa costuma animar.',
        conversa: ['Estava em cima ou embaixo?', 'Quantos faltam?', 'Onde você esconderia?'],
        situacoes: ['chuva', 'limpa'],
      },
      {
        titulo: 'Orelhas de coelho', minutos: 15, preparo: 3, bagunca: 1, semImpressora: true, campo: 'eu',
        desenvolve: 'Faz de conta, coordenação fina e expressão corporal.',
        materiais: ['Uma tira de papel que dê a volta na cabeça', 'Papel pras orelhas', 'Fita adesiva', 'Lápis de cor'],
        passos: [
          'Meça a tira na cabeça da criança e feche com fita.',
          'Ela pinta duas orelhas compridas que você recorta.',
          'Colem as orelhas na tiara.',
          'Brinquem de coelho: pular, farejar e se esconder.',
        ],
        menores: 'Você monta; ela pinta e escolhe as cores.',
        maiores: 'Ela pode desenhar o focinho e os bigodes no rosto com papel colado na bochecha.',
        seNaoQuiser: 'Coloque as orelhas em você e peça pra ela te ensinar a pular como coelho.',
        conversa: ['Como o coelho se mexe?', 'O que ele gosta de comer?', 'Onde ele dorme?'],
        situacoes: ['energia', 'chuva'],
      },
    ],
  },
  {
    id: 'dia-das-maes-2027', nome: 'Dia das Mães', icone: '💐', de: '2027-04-26', ate: '2027-05-09',
    atividades: [
      {
        titulo: 'Cartão da mãozinha', minutos: 15, preparo: 3, bagunca: 3, semImpressora: true, campo: 'tracos',
        desenvolve: 'Percepção do próprio corpo, cores e o prazer de presentear.',
        materiais: ['Tinta guache atóxica', 'Prato raso', 'Folha grossa ou papelão', 'Pano úmido'],
        passos: [
          'Despeje um pouco de tinta no prato.',
          'A criança apoia a mão na tinta e carimba na folha.',
          'Depois de secar, ela desenha em volta (flores, sol, o que quiser).',
          'Quem escreve a data e o nome é o adulto. Guarde: daqui a um ano a mão vai estar maior.',
        ],
        menores: 'Segure o pulso com carinho na hora do carimbo pra não borrar.',
        maiores: 'Ela pode carimbar as duas mãos e transformar os dedos em pétalas.',
        seNaoQuiser: 'Carimbe a sua mão primeiro ao lado. Ela vai querer comparar o tamanho.',
        conversa: ['Qual mão é maior?', 'Que cor a gente usa?', 'Pra quem você quer dar?'],
        seguranca: 'Use só tinta atóxica e lave as mãos logo em seguida.',
        situacoes: ['chuva'],
      },
      {
        titulo: 'Café da manhã montado pela criança', minutos: 20, preparo: 5, bagunca: 2, semImpressora: true, campo: 'eu',
        desenvolve: 'Autonomia, cuidado com o outro e sequência de tarefas.',
        materiais: ['Pão, frutas já cortadas, bolacha', 'Pratinhos e guardanapos', 'Uma bandeja ou tábua', 'Uma flor ou desenho pra enfeitar'],
        passos: [
          'Deixe os ingredientes prontos e cortados na mesa.',
          'A criança escolhe e monta o prato de quem vai receber.',
          'Ela leva a bandeja (com você do lado) e entrega com um "surpresa!".',
          'Comam juntos e deixem ela contar o que preparou.',
        ],
        menores: 'Pratinho com 3 coisas pra ela escolher e colocar.',
        maiores: 'Ela pode fazer um "cardápio" desenhado e servir cada item.',
        seNaoQuiser: 'Pergunte o que ela acha que a pessoa mais gosta de comer. Escolher já é participar.',
        conversa: ['O que você escolheu primeiro?', 'Do que ela mais gosta?', 'Como a gente arruma bonito?'],
        seguranca: 'Bebida quente e faca ficam com o adulto. Para menores de 4 anos, uva e frutas redondas cortadas ao meio no comprimento.',
        situacoes: ['cozinha'],
      },
    ],
  },
];

const hojeBR = () => new Date(Date.now() - 3 * 3600_000).toISOString().slice(0, 10);

/** Pacote ativo hoje, se houver. */
export const especialAtivo = (hoje = hojeBR()) => ESPECIAIS.find((e) => e.de <= hoje && hoje <= e.ate) ?? null;

/** Próximo pacote que ainda vai chegar. */
export const proximoEspecial = (hoje = hojeBR()) => ESPECIAIS.find((e) => e.de > hoje) ?? null;
