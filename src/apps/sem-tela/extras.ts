/** Conteúdo dos extras do Troca a Tela (vendidos no checkout e dentro do app). */

export const KIT_SOCORRO = 'troca-kit-socorro';
export const KIT_ROTINA = 'troca-kit-rotina';
export const KIT_SONO = 'sem-tela-extra-sono';

export type Socorro = { titulo: string; onde: string; passos: string[]; menores: string; maiores: string };

/** Brincadeiras de 5 minutos sem material nenhum: fila, carro, consultório, restaurante. */
export const socorro: Socorro[] = [
  { titulo: 'Eu vejo uma cor', onde: 'Fila, consultório', passos: ['Diga "eu vejo uma coisa azul".', 'A criança procura e aponta.', 'Quem acertar escolhe a próxima cor.'], menores: 'Só cores fortes: vermelho, amarelo, azul.', maiores: 'Pista pelo formato: "é redonda e azul".' },
  { titulo: 'Estátua silenciosa', onde: 'Fila, sala de espera', passos: ['Combine: quando você piscar duas vezes, todo mundo vira estátua.', 'Contem baixinho até 5 parados.', 'Quem se mexer escolhe a próxima pose.'], menores: 'Estátua de 3 segundos, com cara engraçada.', maiores: 'Estátua de bicho: o outro adivinha qual é.' },
  { titulo: 'Conta-conta', onde: 'Carro, ônibus, fila', passos: ['Escolham o que contar: carros brancos, pessoas de óculos, portas.', 'Contem juntos em voz alta.', 'Troquem a coisa contada quando chegar a 10.'], menores: 'Até 3, recomeçando.', maiores: 'Apostar antes: "acho que vamos ver 5 motos".' },
  { titulo: 'Mãozinha escondida', onde: 'Restaurante, consultório', passos: ['Esconda as mãos e mostre de repente com alguns dedos levantados.', 'A criança fala quantos dedos viu.', 'Depois ela mostra e você conta.'], menores: '1 ou 2 dedos, devagar.', maiores: 'As duas mãos, até 10, bem rápido.' },
  { titulo: 'Desenho nas costas', onde: 'Fila, cama, sala de espera', passos: ['Desenhe com o dedo nas costas da criança: bolinha, casa, sol.', 'Ela adivinha o desenho.', 'Agora ela desenha nas suas costas.'], menores: 'Só bolinha e risco, falando "é redondo ou reto?".', maiores: 'Letras do nome ou números.' },
  { titulo: 'História de uma palavra', onde: 'Carro, restaurante', passos: ['Você começa: "Era uma vez um...".', 'A criança completa com uma palavra.', 'Vão revezando, uma frase cada, até a história acabar.'], menores: 'Ela só escolhe o bicho ou o lugar. Você conta.', maiores: 'Colocar um problema no meio: "e aí choveu!".' },
  { titulo: 'O que é o que é?', onde: 'Fila, carro', passos: ['Descreva algo sem falar o nome: "tem rabo, late e gosta de osso".', 'A criança adivinha.', 'Depois ela descreve uma coisa pra você.'], menores: 'Bichos com o som deles: "faz muuu".', maiores: 'Coisas da casa ou da escola.' },
  { titulo: 'Mímica de bicho', onde: 'Sala de espera, restaurante', passos: ['Imite um bicho só com as mãos e o rosto, sem som.', 'A criança adivinha.', 'Troquem.'], menores: 'Bichos fáceis: gato, peixe, passarinho.', maiores: 'Bicho fazendo alguma coisa: "o gato com fome".' },
  { titulo: 'Seu mestre mandou sentado', onde: 'Consultório, restaurante', passos: ['"Seu mestre mandou... tocar o nariz".', 'A criança faz, sentada.', 'Se você não falar "seu mestre mandou", não vale fazer.'], menores: 'Sem pegadinha: só ordens engraçadas.', maiores: 'Ordens mais rápidas e a pegadinha.' },
  { titulo: 'Rima rápida', onde: 'Carro, fila', passos: ['Fale uma palavra: "mão".', 'A criança procura outra que termina igual: pão, chão, cão.', 'Vale palavra inventada.'], menores: 'Você fala duas e ela escolhe qual rima.', maiores: 'Quem achar 3 rimas escolhe a próxima palavra.' },
  { titulo: 'Batida misteriosa', onde: 'Restaurante, sala de espera', passos: ['Bata um ritmo baixinho na mesa ou na perna: 3 batidas.', 'A criança repete igual.', 'Aumentem uma batida a cada rodada.'], menores: '2 batidas, devagar.', maiores: 'Misturar batida forte e fraca.' },
  { titulo: 'Quem sou eu da família', onde: 'Carro, fila', passos: ['Imite alguém da família: a voz do avô, o jeito da tia.', 'A criança adivinha quem é.', 'Ela imita alguém pra você.'], menores: 'Imitar só o jeito de rir ou de chamar.', maiores: 'Imitar uma frase que a pessoa sempre fala.' },
  { titulo: 'Caretas do sentimento', onde: 'Consultório, fila', passos: ['Faça a cara de feliz, bravo, triste ou assustado.', 'A criança fala o nome do sentimento.', 'Troquem.'], menores: 'Só feliz e bravo, bem exagerado.', maiores: 'Contar "quando você fica assim?".' },
  { titulo: 'Contagem do respiro', onde: 'Consultório, antes da vacina, birra', passos: ['Abra a mão como uma estrela.', 'A criança passa o dedo subindo em cada dedo (puxa o ar) e descendo (solta o ar).', 'Cinco dedos, cinco respiros.'], menores: 'Você passa o dedo e ela só respira junto.', maiores: 'Ela faz sozinha na própria mão.' },
  { titulo: 'Jogo do contrário', onde: 'Fila, carro', passos: ['Fale uma palavra: "grande".', 'A criança fala o contrário: "pequeno".', 'Vão rápido: alto, quente, dia, cheio.'], menores: 'Fazer com o corpo: grande abre os braços, pequeno se encolhe.', maiores: 'Ela escolhe as palavras pra você.' },
];

export type Secao = { titulo: string; icone: string; texto?: string; itens: string[] };

/** Kit Rotina Visual: rotina, combinados da tela e cantinho da calma, feitos à mão (impressão opcional). */
export const rotina: Secao[] = [
  {
    titulo: 'Rotina visual feita à mão', icone: '🗓️',
    texto: 'Criança pequena ainda não entende relógio, mas entende figura. Ver o que vem depois diminui a briga na hora de trocar de atividade.',
    itens: [
      'Recorte 6 a 8 quadrados de papelão ou papel grosso, do tamanho da palma da mão.',
      'Em cada um, desenhem juntos um momento do dia: acordar ☀️, comer 🍽️, brincar 🧸, banho 🛁, tela combinada 📺, jantar 🍲, história 📖, dormir 🌙.',
      'Cole os cartões numa tira na parede, na altura dos olhos da criança, na ordem do dia.',
      'Coloque um prendedor que "anda" pelos cartões: a criança move quando muda o momento.',
      'Nos primeiros dias, você anuncia: "olha a rotina: depois do banho é a história". Em uma semana, ela começa a olhar sozinha.',
    ],
  },
  {
    titulo: 'Combinados da tela', icone: '🤝',
    texto: 'Funciona melhor quando a criança ajuda a decidir e quando a regra vale pra todo mundo da casa.',
    itens: [
      'Tela tem hora certa: escolham juntos um momento do dia e marquem na rotina visual.',
      'Sem tela durante as refeições, nem pra criança nem pros adultos.',
      'Sem tela 1 hora antes de dormir: no lugar, a brincadeira de acalmar do app.',
      'Aviso antes de acabar: "faltam 5 minutos" e depois "último episódio".',
      'Quem desliga é a criança: dá a sensação de controle e diminui a birra.',
      'Depois da tela, uma brincadeira já combinada (escolham no app antes).',
      'Escrevam os combinados numa folha, a criança desenha cada um e todo mundo "assina".',
    ],
  },
  {
    titulo: 'Frases pra desligar sem briga', icone: '💬',
    itens: [
      '"Faltam 5 minutos. Quando acabar, você que aperta o botão."',
      '"Eu sei que é difícil parar quando está legal. Pode ficar bravo, eu fico aqui com você."',
      '"A tela vai descansar. O que a gente vai brincar agora: a cabana ou a massinha?"',
      '"Amanhã, na hora da tela, ela volta. Vamos marcar na rotina?"',
      'Se vier a birra: abaixe na altura da criança, fale pouco e firme, e não negocie mais tempo. Ofereça colo e a próxima atividade.',
    ],
  },
  {
    titulo: 'Cantinho da calma', icone: '🌙',
    texto: 'Um lugar pra se acalmar, não de castigo. A criança vai quando quer, e você vai junto se ela pedir.',
    itens: [
      'Escolha um canto com almofada ou um pufe. Uma cabana de lençol também serve.',
      'Coloque o pote da calma (dia 11 do app), um livro e um bichinho macio.',
      'Faça um cartão com a respiração da estrela: passar o dedo nos dedos da mão, subindo e descendo.',
      'Apresente num momento tranquilo: "esse é o cantinho pra quando o coração ficar acelerado".',
      'Nunca mande pra lá como punição. Se ela for, elogie depois: "você soube se acalmar".',
    ],
  },
];

export const CARTOES = [
  ['☀️', 'Acordar'], ['🪥', 'Escovar'], ['🍽️', 'Comer'], ['🧸', 'Brincar'], ['🌳', 'Passear'], ['📺', 'Tela combinada'],
  ['🛁', 'Banho'], ['🍲', 'Jantar'], ['📖', 'História'], ['🌙', 'Dormir'], ['🏫', 'Escola'], ['🧹', 'Arrumar'],
];

export type Calma = { titulo: string; passos: string[]; menores: string; maiores: string };

/** Rotina do Sono Tranquilo: plano de 7 noites, ritual da noite e brincadeiras calmas pra antes de dormir. */
export const sonoPlano: Secao[] = [
  {
    titulo: 'O ritual da noite (sempre igual)', icone: '🌙',
    texto: 'O corpo da criança aprende pelo que se repete. Fazer as mesmas coisas, na mesma ordem, avisa o cérebro que está chegando a hora de dormir.',
    itens: [
      'Tela desligada 1 hora antes de deitar, pra todo mundo da casa que estiver no quarto.',
      'Banho morno e pijama.',
      'Escovar os dentes.',
      'Uma brincadeira calma desta lista (5 a 10 minutos).',
      'Uma história, com a luz baixa.',
      'A frase de boa noite de vocês, sempre a mesma.',
      'Luz apagada ou só uma luz fraquinha, e a porta do jeito que a criança prefere.',
    ],
  },
  {
    titulo: 'Plano de 7 noites', icone: '🗓️',
    texto: 'Uma mudança pequena por noite. Na 7ª, o ritual completo já está no lugar.',
    itens: [
      'Noite 1: escolham juntos o horário de deitar e marquem no cartão da rotina.',
      'Noite 2: a tela desliga 1 hora antes. No lugar, uma brincadeira calma.',
      'Noite 3: entra o banho morno, sempre na mesma hora.',
      'Noite 4: a criança escolhe o pijama e o bichinho que vai dormir com ela.',
      'Noite 5: luz baixa durante a história. Nada de luz forte depois do banho.',
      'Noite 6: criem a frase de boa noite de vocês.',
      'Noite 7: ritual completo, do banho até a frase. Repetir todas as noites.',
    ],
  },
  {
    titulo: 'Frases pra hora de dormir', icone: '💬',
    itens: [
      '"Agora o dia vai descansar, e a gente também."',
      '"Depois da história, é hora do travesseiro. Quer escolher a história?"',
      '"Eu vou estar aqui na sala. Se precisar, me chama baixinho."',
      '"Amanhã, quando o sol acordar, a gente brinca de novo."',
      'Se ela levantar: leve de volta pra cama com calma, poucas palavras e sem bronca. Repetir é o que funciona.',
    ],
  },
  {
    titulo: 'Quando procurar o pediatra', icone: '🩺',
    texto: 'Este guia ajuda na rotina, mas não substitui consulta. Fale com o pediatra se a criança ronca alto ou para de respirar dormindo, acorda muitas vezes toda noite, tem muito medo de dormir ou se o sono mudou de repente.',
    itens: [],
  },
];

export const sonoCalma: Calma[] = [
  { titulo: 'Respiração do balão', passos: ['Deitados, a criança põe a mão na barriga.', 'Puxa o ar devagar e a barriga enche como um balão.', 'Solta o ar bem devagar e o balão murcha. Repetir 5 vezes.'], menores: 'Você respira junto, exagerando o barulho do ar.', maiores: 'Contar até 3 enchendo e até 4 esvaziando.' },
  { titulo: 'Boa noite, corpo', passos: ['Com voz baixinha, dê boa noite pra cada parte do corpo.', '"Boa noite, pezinhos" e a criança mexe e depois deixa parado.', 'Vá subindo até os olhos: "boa noite, olhinhos".'], menores: 'Você encosta de leve em cada parte.', maiores: 'Ela escolhe a ordem e fala junto.' },
  { titulo: 'Massagem da pizza', passos: ['A criança deita de barriga pra baixo.', 'Nas costas dela, "abra a massa" com as mãos, "passe o molho" em círculos e "coloque os ingredientes" com os dedos.', 'No final, "a pizza vai pro forno": um abraço quentinho.'], menores: 'Massagem bem leve e curta.', maiores: 'Ela escolhe os ingredientes e depois faz em você.' },
  { titulo: 'Lanterna das sombras', passos: ['Luz apagada e uma lanterna (ou a luz do celular, com a tela virada pra parede).', 'Faça bichos de sombra com a mão: cachorro, passarinho, coelho.', 'Termine com a sombra "indo dormir": a mão se fecha devagar.'], menores: 'Só um bicho, com o som dele baixinho.', maiores: 'Ela inventa um bicho e conta o nome.' },
  { titulo: 'Caixinha dos três bons', passos: ['Pergunte: "quais foram 3 coisas boas de hoje?".', 'A criança conta e você conta as suas.', 'Guardem as três numa "caixinha" imaginária embaixo do travesseiro.'], menores: 'Uma coisa boa só, com ajuda: "você gostou do parque?".', maiores: 'Três coisas e uma que ela quer fazer amanhã.' },
  { titulo: 'Estátua que dorme', passos: ['Brinquem de estátua devagar: cada vez a estátua fica mais mole.', 'Estátua de pé, depois sentada, depois deitada.', 'A última estátua é a que "dorme" e fica paradinha contando até 10.'], menores: 'Você conta e ela só fica mole.', maiores: 'Ficar paradinha até 20.' },
  { titulo: 'Sussurro do dia', passos: ['Só vale falar sussurrando.', 'Contem baixinho o que fizeram hoje, do acordar até agora.', 'A voz vai ficando cada vez mais baixa até virar silêncio.'], menores: 'Você conta e ela só responde sim ou não sussurrando.', maiores: 'Ela conta na ordem certa do dia.' },
  { titulo: 'Bichinho na barriga', passos: ['Coloque um bichinho de pelúcia na barriga da criança deitada.', 'Ela respira devagar pra "ninar" o bichinho, subindo e descendo.', 'O bichinho dorme primeiro, e ela vai junto.'], menores: 'Um bichinho leve e a respiração junto com você.', maiores: 'Contar quantas vezes o bichinho subiu.' },
  { titulo: 'Céu de mentirinha', passos: ['Deitados, olhem pro teto com a luz apagada.', 'Imaginem juntos as estrelas: "ali tem uma bem grande".', 'Contem estrelas imaginárias bem devagar, cada vez mais baixinho.'], menores: 'Até 5 estrelas, apontando com o dedo.', maiores: 'Inventar o nome de uma estrela nova.' },
  { titulo: 'Música do mesmo jeito', passos: ['Escolham uma canção de ninar ou uma música calma da família.', 'Cante sempre a mesma, toda noite, no mesmo ponto do ritual.', 'Cada noite, um pouco mais baixo no final.'], menores: 'Cantar segurando a mão.', maiores: 'Ela canta uma parte e você a outra.' },
  { titulo: 'Desenho nas costas, versão sono', passos: ['Desenhe bem devagar nas costas: uma lua, uma estrela, uma nuvem.', 'A criança adivinha sem abrir os olhos.', 'Termine com um "cobertor" de mão inteira, deslizando.'], menores: 'Só lua e bolinha, e você conta o que é.', maiores: 'Letras do nome dela.' },
  { titulo: 'História de três palavras', passos: ['A criança escolhe três palavras: um bicho, um lugar e uma cor.', 'Você conta uma história curtinha e calma com as três.', 'No final, todo mundo da história vai dormir.'], menores: 'Ela escolhe só o bicho.', maiores: 'Ela ajuda a contar o final.' },
];

export const SONO_CARTAO = [['🛁', 'Banho'], ['🪥', 'Dentes'], ['🧸', 'Brincar calmo'], ['📖', 'História'], ['💬', 'Boa noite'], ['🌙', 'Dormir']];
