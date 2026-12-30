// As falas do Conde Pompom, separadas pelo gesto que ele faz ao dizer cada uma (os gestos estão em pompom.js).
const SEMPRE = {
  vela: [
    'Acendi a vela. Pode pegar o livro.', 'Esta vela já ouviu mais histórias do que eu.', 'Se a vela apagar, foi suspense demais.',
    'Luz de vela deixa qualquer capítulo mais misterioso.', 'Ops, foi um suspiro meu. O livro estava emocionante.', 'Economizo na luz e gasto em livros.',
    'A vela tremeu. Será que tem fantasma na estante?', 'No meu castelo, a conta de luz é só cera.', 'Guardei um lugar para você perto da vela.',
    'Esta vela tem cheiro de biblioteca antiga.', 'Assoprei sem querer. Fiquei nervoso com o vilão.',
  ],
  esconder: [
    'Shhh. Estou na melhor parte.', 'Alho eu dispenso. Spoiler também.', 'Não me conte o final! Já tapei os olhos.', 'Tem cena de susto? Avise quando passar.',
    'Se alguém perguntar, eu não estou. Estou lendo.', 'Eu não chorei. Entrou uma vírgula no meu olho.', 'Li uma cena romântica. Fiquei com vergonha.',
    'Este livro é meu esconderijo favorito.', 'Achei que ouvi um spoiler chegando.', 'Finja que não me viu espiando a última página.', 'Vampiro com medo de livro de terror? Nunca. Talvez. Sim.',
    'Quem inventou o suspense não tinha pena de cachorros.',
  ],
  morcego: [
    'Vampiro que é vampiro lê até de madrugada.', 'Eu não mordo livros. Só marco a página com a pata.', 'Todo conde tem um castelo. O meu é feito de livros.', 'Pode me chamar de Pompom. Conde é só para os vilões.',
    'Aquele é o Horácio. Ele entrega meus livros à noite.', 'O Horácio só lê de cabeça para baixo.', 'Meu morcego devolveu um livro com atraso de cem anos.', 'Não apareço no espelho, mas fico ótimo em capa de livro.',
    'Troquei o caixão por uma poltrona de leitura.', 'Só entro se for convidado. Obrigado por abrir o site!', 'Sangue? Prefiro suco de uva e um bom romance.', 'Viver para sempre ajuda com a pilha de livros.',
    'Tenho trezentos anos e ainda não li tudo o que queria.', 'O Horácio perguntou se tem livro sobre morcegos.',
  ],
  orelhas: [
    'Minhas orelhas são grandes para ouvir histórias.', 'Livro também tem orelha. A minha é mais fofinha.', 'Ouvi barulho de página virando. Foi você?', 'Leia em voz alta. Estou de orelhas em pé!',
    'Marcar a página dobrando a orelha? Senti daqui.', 'Audiolivro foi feito para orelhas como as minhas.', 'Escutou? Tem um livro chamando você na estante.', 'Minha orelha esquerda gosta de drama. A direita, de comédia.',
    'Conte mais. Eu sou todo ouvidos. E orelhas.', 'Quando a história é boa, minhas orelhas voam.',
  ],
  ler: [
    'Só mais um capítulo. Eu não conto para ninguém.', 'Reler também conta. E é muito bom.', 'Peraí, deixe eu terminar este parágrafo.', 'Capítulo curto é armadilha. Quando vi, li cinco.',
    'Li a mesma linha três vezes. Eu estava olhando para você.', 'Virar página é o meu exercício do dia.', 'Este capítulo terminou de um jeito que não se faz!', 'Já estou na página... não lembro. Mas está ótimo.',
    'Tem frase que a gente lê duas vezes só de carinho.', 'Um livro por vez? Eu tento. Não consigo.', 'Anote aquela frase bonita antes que ela fuja.', 'Nas entrelinhas eu sempre encontro petiscos.',
  ],
  cochilar: [
    'Leia no seu ritmo. Eu espero aqui.', 'Um livro, uma manta e eu. Precisa de mais?', 'Só vou descansar os olhos... um minutinho...', 'Sonhei que a estante não tinha fim. Foi lindo.',
    'Dormir com o livro na cara também é leitura.', 'Não estou dormindo. Estou imaginando a cena.', 'Hoje deu preguiça? Tudo bem. O livro não foge.', 'Uma soneca entre dois capítulos faz milagre.',
    'Zzz... não, vilão... devolva meu marcador... zzz...', 'Meu travesseiro é um livro de mil páginas.', 'Descansar também faz parte da história.',
  ],
  rir: [
    'Cheirinho de livro novo é meu petisco preferido.', 'Escolher livro pela capa? Eu entendo. A minha é linda.', 'Que bom ver você por aqui!', 'Estava com saudade. Faz tempo? Para mim, faz.',
    'Você, eu e um livro. Que trio!', 'Livro bom deixa o rabinho balançando. Pena que a capa esconde.', 'Você tem ótimo gosto. Afinal, me escolheu.', 'Ganhei o dia: você apareceu.',
    'Meu coração de vampiro até bateu agora.', 'Carinho na cabeça vale como marcador de página?', 'Gosto de livro com cachorro. E que ele fique bem no final!', 'Sua estante é o lugar mais bonito do castelo.',
    'Se eu fosse um livro, seria de abraçar.',
  ],
  pes: [
    'Au! Quer dizer... boa leitura!', 'Dez páginas hoje já são dez a mais.', 'Conde Pompom, ao seu dispor. E ao dispor dos seus livros.', 'Estou tão animado que meus pés leem junto.', 'Livro novo! Livro novo! Livro novo!',
    'Fui pegar um livro e voltei com sete.', 'Uma página já é um começo.', 'Vamos? Você pega o livro, eu pego a manta.', 'Terminar um livro merece dancinha.', 'Eu ia passear, mas chegou a parte boa.',
    'Minhas patinhas aprovam esta leitura.', 'Cinco minutinhos de leitura? Eu topo!',
  ],
  curioso: [
    'Qual livro você leria em voz alta para mim?', 'Largar um livro chato não é crime, viu?', 'Se o livro fizer chorar, minha capa serve de lenço.', 'Já anotou o que achou do livro? Depois a gente esquece.', 'Qual personagem você convidaria para jantar?',
    'Você é de marcador ou de papelzinho qualquer?', 'Livro primeiro ou filme primeiro?', 'Em qual livro você moraria por uma semana?', 'Você também dá voz diferente para cada personagem?', 'Qual vilão você perdoaria?',
    'Lê a última página antes? Prometo não julgar.', 'Que livro você daria de presente para um conde?', 'Dia de chuva pede mistério ou romance?', 'Você arruma a estante por cor, por autor ou por milagre?', 'Qual livro você queria ler de novo pela primeira vez?',
  ],
  procurar: [
    'Deixei uma coisa no baú. Já volto!', 'Cadê aquele osso... quer dizer, aquele livro?', 'Não repare na bagunça. Nem no meu bumbum.', 'Aposto que meu marcador está no fundo do baú.',
    'Um minutinho. Preciso achar meu tesouro.', 'Todo castelo tem um baú. O meu só tem bagunça.',
  ],
  virar: [
    'Quer ver um truque? Não tire os olhos da capa.', 'Vou ali na lua e já volto. Cuide do meu livro!', 'Abracadabra, pé de cabra, alho e... não, sem alho!', 'Virar morcego é fácil. Difícil é parar de rodar.',
    'Preciso esticar as asas. Ler sentado cansa.', 'De cabeça para baixo, todo livro tem reviravolta.', 'O Horácio me ensinou a voar. Faltou ensinar a pousar.', 'Modo morcego ligado. Modo leitura, já volto!',
  ],
  olhar: [
    'Você viu meu marcador? Estava aqui agora mesmo.', 'Emprestei um livro em 1820 e ainda não devolveram.', 'Comprar livro e ler livro são dois hobbies diferentes.', 'Não conte para a estante, mas cabe mais um.', 'Alguém mexeu na minha pilha de livros?',
    'Tem um livro me olhando. Acho que é a vez dele.', 'Se perguntarem, este livro sempre esteve aqui.', 'Estou vigiando seus livros. Nenhum fugiu hoje.', 'Procuro um livro de capa azul. Não lembro mais nada dele.', 'Livro emprestado é igual a gato: volta quando quer.',
  ],
};
// Só aparecem na hora certa. h: hora, d: dia da semana (0 é domingo), m: mês (0 é janeiro), dia: dia do mês.
const NA_HORA = [
  [({ h }) => h >= 5 && h < 12, { cochilar: ['Bom dia! Vampiro acordado de manhã é prova de amor.', 'Ainda está claro? Então leio debaixo da capa.'], ler: ['Café para você, livro para nós dois.'], pes: ['Bom dia! Um capítulo antes de tudo?'] }],
  [({ h }) => h >= 12 && h < 18, { ler: ['Boa tarde! Hora perfeita para umas páginas.'], cochilar: ['Depois do almoço, leio dois parágrafos e durmo três.'], curioso: ['Pausa da tarde: chá, biscoito ou capítulo?'], esconder: ['Sol da tarde? Vou ficar atrás do livro, obrigado.'] }],
  [({ h }) => h >= 18, { vela: ['Boa noite! Agora sim, meu horário nobre.', 'Noite chegando. Acendo a vela e você escolhe o livro.'], morcego: ['A lua subiu. O castelo está aberto para leitura.'], rir: ['Como foi o seu dia? O meu melhorou agora.'] }],
  [({ h }) => h < 5, { morcego: ['Madrugada! Você também virou vampiro?'], cochilar: ['Já é tarde... o livro promete esperar até amanhã.'], esconder: ['Shhh. A casa dorme e nós lemos.'], olhar: ['Só mais um capítulo, você disse. Faz três horas.'] }],
  [({ d }) => d === 0, { cochilar: ['Domingo é dia de ler sem olhar o relógio.'] }],
  [({ d }) => d === 1, { curioso: ['Segunda-feira pede um livro bem gostoso, não acha?'] }],
  [({ d }) => d === 5, { pes: ['Sexta-feira! O fim de semana tem cheiro de livro.'] }],
  [({ d }) => d === 6, { ler: ['Sábado: o plano é ler. Se sobrar tempo, ler mais.'] }],
  [({ m, dia }) => m === 0 && dia < 16, { pes: ['Ano novo, pilha nova! A antiga também conta.'], curioso: ['Já escolheu os livros da meta deste ano?'] }],
  [({ m, dia }) => m === 3 && dia === 23, { rir: ['Hoje é o Dia Mundial do Livro! Feliz nosso dia!'] }],
  [({ m }) => m === 5, { vela: ['Junho! Troquei a vela por uma fogueirinha.'] }],
  [({ m, dia }) => m === 9 && dia === 29, { rir: ['Hoje é o Dia Nacional do Livro! Vamos comemorar lendo?'] }],
  [({ m, dia }) => m === 9 && dia > 24, { morcego: ['Halloween chegando. Eu já vim fantasiado de mim.'] }],
  [({ m, dia }) => m === 11 && dia < 26, { rir: ['Pedi livros de Natal. E uma capa nova para combinar.'], vela: ['Vela, manta e panetone. Só falta o livro.'] }],
  [({ m, dia }) => m === 11 && dia > 25, { curioso: ['O ano está acabando. Qual foi o seu livro preferido?'] }],
];
const lista = (grupo) => Object.values(grupo).flat();
export const DE_SEMPRE = lista(SEMPRE), TODAS = [...DE_SEMPRE, ...NA_HORA.flatMap(([, g]) => lista(g))];
export const daHora = (t = new Date()) => { const q = { h: t.getHours(), d: t.getDay(), m: t.getMonth(), dia: t.getDate() }; return NA_HORA.filter(([vale]) => vale(q)).flatMap(([, g]) => lista(g)); };
export const gestoDe = new Map([SEMPRE, ...NA_HORA.map(([, g]) => g)].flatMap((g) => Object.entries(g).flatMap(([ato, ls]) => ls.map((t) => [t, ato]))));
