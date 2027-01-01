// O que o Conde Pompom lê e diz enquanto lê junto. Ele avança uma página a cada dois minutos de leitura da pessoa, somando todas as vezes:
// por isso a página dele não precisa ser guardada, e ele sempre continua de onde parou.
import { gestoDe } from './dialogos.js';

// Cada livro: nome, páginas e o que ele comenta ao chegar em cada uma (página, gesto, fala).
export const LIVROS = [
  ['Dom Cãosmurro', 148, [
    [1, 'pes', 'Comecei Dom Cãosmurro. Dizem que o narrador late mais do que morde.'],
    [8, 'curioso', 'Bentinho prometeu virar padre. Ele não parece muito animado.'],
    [15, 'rir', 'Capitu riscou o nome dos dois no muro. Com a pata! Que letra linda.'],
    [24, 'esconder', 'Primeiro beijo. Quer dizer, primeira lambida. Tapei os olhos.'],
    [33, 'olhar', 'Olhos de ressaca, diz aqui. Os meus ficam assim quando vejo petisco.'],
    [42, 'ler', 'O José Dias só fala difícil. Amaríssimo! Vou usar essa palavra amanhã.'],
    [47, 'rir', 'Bentinho saiu do seminário! Comemorei com as orelhas.'],
    [53, 'rir', 'Casaram! Jogaram ração no lugar do arroz. Chorei um pouquinho.'],
    [60, 'curioso', 'O Escobar é amigo demais. Estou de olho nele.'],
    [68, 'orelhas', 'Nasceu um filhote! Já gostei dele.'],
    [77, 'esconder', 'O Escobar foi nadar com o mar bravo. Não gostei do rumo disso.'],
    [88, 'curioso', 'Bentinho está com ciúme até da sombra. Respira, rapaz.'],
    [101, 'orelhas', 'Ele jura que o filhote tem as orelhas do Escobar. Orelha é tudo igual!'],
    [118, 'esconder', 'Que capítulo frio. Vou me enrolar na capa.'],
    [134, 'olhar', 'Faltam poucas páginas. Estou lendo mais devagar de propósito.'],
    [148, 'olhar', 'Terminei! Afinal, Capitu escondeu o osso ou não? Preciso conversar.'],
  ]],
  ['O Morro dos Latidos Uivantes', 176, [
    [1, 'pes', 'Livro novo: O Morro dos Latidos Uivantes. Já senti um vento.'],
    [9, 'curioso', 'Um visitante perdido na neve. Eu teria latido para avisar.'],
    [18, 'orelhas', 'Ouvi um galho batendo na janela. Era no livro. Eu acho.'],
    [29, 'olhar', 'O Heathcãoff chegou, todo molhado e sem nome na coleira.'],
    [40, 'rir', 'Catherine e Heathcãoff correm soltos no campo. Que inveja boa.'],
    [52, 'curioso', 'Charneca é um campo com muito vento. Fui ver no dicionário.'],
    [64, 'esconder', 'Ela falou, e ele só ouviu a metade. Ai, ai, ai.'],
    [77, 'orelhas', 'Ele foi embora no meio da tempestade. Sem guarda-chuva!'],
    [90, 'olhar', 'Heathcãoff voltou rico e de cara fechada. Nem abanou o rabo.'],
    [103, 'esconder', 'Todo mundo uiva com todo mundo nesta casa. Puxei a capa.'],
    [117, 'ler', 'A Nelly conta tudo. Toda história precisa de alguém de orelha em pé.'],
    [131, 'curioso', 'Agora há uma segunda Catherine. Anotei na pata para não confundir.'],
    [146, 'rir', 'Alguém está ensinando alguém a ler! É a minha parte preferida.'],
    [160, 'olhar', 'O vento sossegou um pouco. Eu também.'],
    [176, 'olhar', 'Terminei! Que família difícil. Faltou alguém dar um abraço neles.'],
  ]],
  ['Orgulho e Petisco', 212, [
    [1, 'rir', 'Abri Orgulho e Petisco. Já gosto de metade do título.'],
    [11, 'curioso', 'Chegou um vizinho solteiro e cheio de petiscos. A rua toda já sabe.'],
    [24, 'pes', 'Tem baile! Ensaiei um passo aqui na almofada.'],
    [37, 'olhar', 'O Senhor Dársio não quis dançar. Que focinho empinado.'],
    [50, 'rir', 'A Elizabeth respondeu à altura. Abanei o rabo sem perceber.'],
    [63, 'curioso', 'Ela andou na lama só para ver a irmã. Patas sujas, coração limpo.'],
    [77, 'esconder', 'O primo pediu a pata dela em casamento. Que vergonha alheia.'],
    [92, 'ler', 'Um elogio e uma bronca na mesma frase. Essa autora é danada.'],
    [106, 'esconder', 'O Dársio se declarou do pior jeito possível. Tapei os olhos.'],
    [121, 'ler', 'Ele escreveu uma carta. Eu li duas vezes, e ela também.'],
    [138, 'pes', 'Ela foi conhecer a casa dele. O jardim tem lugar para correr!'],
    [155, 'orelhas', 'Uma das irmãs fugiu. A casa toda está latindo.'],
    [172, 'curioso', 'Alguém ajudou em segredo. Eu sei quem foi, mas não conto.'],
    [194, 'rir', 'Os dois estão passeando juntos. Anda logo, Dársio!'],
    [212, 'olhar', 'Terminei! Menos orgulho e mais petisco. Foi a lição que eu tirei.'],
  ]],
  ['Vinte Mil Latidos Submarinos', 240, [
    [1, 'pes', 'Hoje começo Vinte Mil Latidos Submarinos. Sequei as patas antes.'],
    [13, 'curioso', 'Tem um monstro no mar. Todo mundo viu, e ninguém concorda.'],
    [27, 'orelhas', 'Caíram na água! E o monstro é de metal.'],
    [42, 'olhar', 'O Capitão Nemau manda em tudo e não explica nada.'],
    [57, 'rir', 'O submarino tem biblioteca! Doze mil livros. Onde eu me inscrevo?'],
    [73, 'ler', 'Uma página inteira só de peixes. Li com calma e deu fome.'],
    [89, 'curioso', 'Foram passear no fundo do mar. De roupa e tudo.'],
    [105, 'esconder', 'Tubarões! Tirei os pés da beira da almofada.'],
    [122, 'rir', 'Encalharam. Até submarino tem dia ruim.'],
    [140, 'olhar', 'Acharam uma cidade afundada. É tão bonito que nem lati.'],
    [158, 'orelhas', 'Chegaram ao polo sul. E eu cheguei mais perto da lareira.'],
    [176, 'esconder', 'Ficaram presos no gelo. Estou prendendo a respiração com eles.'],
    [195, 'esconder', 'Uma lula gigante! São patas demais para um bicho só.'],
    [217, 'curioso', 'O Capitão toca órgão de madrugada. Eu uivo. Cada um com o seu.'],
    [240, 'olhar', 'Terminei! Nunca fui tão longe sem sair da almofada.'],
  ]],
  ['O Gato dos Baskervilles', 164, [
    [1, 'curioso', 'Comecei O Gato dos Baskervilles. O título já me deu arrepio.'],
    [10, 'olhar', 'Sherlock Ossos descobriu tudo só de olhar uma bengala.'],
    [22, 'orelhas', 'É uma lenda antiga, com um bicho enorme que mia no escuro.'],
    [34, 'esconder', 'Acharam pegadas. Enormes! E ninguém ouviu nada.'],
    [46, 'curioso', 'Sumiu uma bota no hotel. Desta vez não fui eu.'],
    [58, 'ler', 'O Doutor Auauson anota tudo. Ele é o meu preferido.'],
    [70, 'orelhas', 'Ouviram um miado no pântano. Olhei para trás, só por garantia.'],
    [83, 'olhar', 'Tem alguém no alto da pedra, na frente da lua. Quem será?'],
    [97, 'curioso', 'Já desconfiei de todos. Até do mordomo. Até do Horácio.'],
    [112, 'rir', 'Sherlock Ossos estava escondido ali perto! Eu sabia. Mentira.'],
    [126, 'esconder', 'Neblina, passos e um miado. Vou ler com um olho só.'],
    [141, 'esconder', 'Ele apareceu! E brilha no escuro!'],
    [153, 'rir', 'Era só tinta. Que alívio para os gatos de bem.'],
    [164, 'olhar', 'Terminei! Acertei o culpado. Na terceira tentativa.'],
  ]],
];
const AO_LER = {
  ler: ['Viramos a página juntos. Você ouviu?', 'Li um parágrafo tão bonito que voltei para ler de novo.', 'Estou na sua frente! Mentira, voltei duas páginas.', 'Só se ouve a lareira e a gente virando página.', 'Achei uma palavra nova. Guardei no bolso da capa.', 'Marquei uma frase para mostrar a você depois.'],
  orelhas: ['O Horácio está dormindo ali em cima. Vamos ler baixinho.', 'O fogo estalou e eu levei um susto. Ninguém viu.', 'Uma coruja piou lá fora. Ela também deve estar lendo.'],
  pes: ['Meus pés já estão quentinhos. E os seus?', 'Esta almofada já tem o meu formato. Ajeite a sua também.'],
  rir: ['Ri sozinho aqui. Depois eu conto.', 'Um capítulo terminou e eu nem percebi. Fui para o próximo.'],
  curioso: ['A sua história está boa? A minha acabou de complicar.', 'Se cansar do seu, a gente troca. Eu penso no caso.'],
  olhar: ['Meu avô, no retrato, leu esta biblioteca inteira. Duas vezes.', 'Tem um vilão na minha página. Estou de olho nele.'],
  esconder: ['Não olhe agora, mas a minha página ficou assustadora.'],
};
// Uma vela se acende a cada dez minutos; com a sexta, fecha uma hora.
const DAS_VELAS = ['Dez minutos! Acendi a primeira vela.', 'Vinte minutos. A sala está ficando bonita.', 'Meia hora juntos. Até meu livro esquentou.', 'Quarenta minutos. Eu nem vi passar, e você?', 'Cinquenta minutos! Falta uma vela para a hora cheia.', 'Uma hora! Todas as velas acesas. Beba uma água, eu seguro a página.'];
const DIZ = {
  comeco: ['rir', 'Abri o meu também. Boa leitura para nós dois!'], pausa: ['cochilar', 'Pode ir. Eu guardo a sua página com a pata.'], volta: ['rir', 'Voltou! Eu tinha parado bem no meio da frase.'],
  primeira: ['vela', 'Acendi a lareira e guardei um lugar para você. Vamos ler?'], devagar: ['rir', 'Ler devagar também é ler. Adorei a companhia.'], terminou: ['rir', 'Livro terminado! Que orgulho. Vou contar para o Horácio.'],
};
LIVROS.forEach(([, , ls]) => ls.forEach(([, g, t]) => gestoDe.set(t, g)));
Object.entries(AO_LER).forEach(([g, ls]) => ls.forEach((t) => gestoDe.set(t, g)));
DAS_VELAS.forEach((t) => gestoDe.set(t, 'rir')); Object.values(DIZ).forEach(([g, t]) => gestoDe.set(t, g));

/** Onde ele está, com todos os minutos que a pessoa já leu: livro, página e total. */
export function paginaDele(minutos) {
  let p = Math.floor(minutos / 2) + 1; const total = LIVROS.reduce((s, l) => s + l[1], 0); p = ((p - 1) % total) + 1;
  for (const [nome, paginas, falas] of LIVROS) { if (p <= paginas) return { nome, paginas, pagina: p, falas }; p -= paginas; }
  return null;
}
/** A fala da história entre duas páginas dele, se ele passou por alguma. */
export const daHistoria = (antes, agora) => agora.falas.findLast(([p]) => p <= agora.pagina && (antes.nome !== agora.nome || p > antes.pagina))?.[2];
export const daVela = (n) => DAS_VELAS[n - 1];
export const quando = (k) => DIZ[k][1];
export const aoChegar = (minutos) => { const d = paginaDele(minutos); return minutos ? `Parei na página ${d.pagina} de ${d.nome}. Vamos continuar?` : quando('primeira'); };
export const aoTerminar = (suas, dele) => (suas > 0 ? `${suas === 1 ? 'Uma página' : `${suas} páginas`}! Eu li ${dele}. ${suas >= dele ? 'Você ganhou, mas eu tenho patas.' : 'Ganhei por pouco.'}` : quando('devagar'));
let ditas = [];
export function soltas() { const todas = Object.values(AO_LER).flat(); let sobra = todas.filter((t) => !ditas.includes(t)); if (!sobra.length) { ditas = []; sobra = todas; } const t = sobra[Math.floor(Math.random() * sobra.length)]; ditas.push(t); return t; }
