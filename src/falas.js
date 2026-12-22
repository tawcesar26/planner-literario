// O que o mascote diz. O Conde Pompom, que é o padrão, sorteia as falas e troca sozinho; os outros seguem a ordem.
import { concluidos, lendo, lidos, metaDe, porPrazo, quero } from './calculos.js';
import { estado, ui } from './dados/estado.js';
import { anoDe, livros, mesDe, MESES } from './util.js';

export const ehPompom = () => estado.config.mascote === 'img/icone.png';
const DO_POMPOM = [
  'Conde Pompom, ao seu dispor. E ao dispor dos seus livros.', 'Pode me chamar de Pompom. Conde é só para os vilões.', 'Todo conde tem um castelo. O meu é feito de livros.',
  'Au! Quer dizer... boa leitura!', 'Acendi a vela. Pode pegar o livro.', 'Só mais um capítulo. Eu não conto para ninguém.',
  'Cheirinho de livro novo é meu petisco preferido.', 'Eu não mordo livros. Só marco a página com a pata.', 'Vampiro que é vampiro lê até de madrugada.',
  'Escolher livro pela capa? Eu entendo. A minha é linda.', 'Largar um livro chato não é crime, viu?', 'Reler também conta. E é muito bom.',
  'Dez páginas hoje já são dez a mais.', 'Qual livro você leria em voz alta para mim?', 'Shhh. Estou na melhor parte.',
  'Leia no seu ritmo. Eu espero aqui.', 'Minhas orelhas são grandes para ouvir histórias.', 'Um livro, uma manta e eu. Precisa de mais?',
  'Se o livro fizer chorar, minha capa serve de lenço.', 'Alho eu dispenso. Spoiler também.', 'Já anotou o que achou do livro? Depois a gente esquece.',
];
// A série entre parênteses deixaria a fala comprida demais.
const nome = (l) => l.titulo.replace(/\s*[([][^)\]]*[)\]]/g, '').trim() || l.titulo;
const sorteado = (ls) => ls[Math.floor(Math.random() * ls.length)];
// Comentários sobre as leituras da pessoa.
function dasLeituras() {
  const [l, ...outros] = lendo(), [proximo] = quero().sort(porPrazo), meta = metaDe(ui.ano), falta = meta - lidos().length, parado = outros.findLast((x) => Date.now() - Date.parse(x.inicio) > 60 * 864e5);
  return [
    l?.pagina && l.paginas > l.pagina ? `${l.paginas - l.pagina === 1 ? 'Falta 1 página' : `Faltam ${l.paginas - l.pagina} páginas`} para terminar ${nome(l)}!` : l ? `Como está a leitura de ${nome(l)}?` : proximo ? `Que tal começar ${nome(proximo)}?` : 'Que tal começar um livro?',
    meta && (falta > 0 ? `Mais ${livros(falta)} e a meta de ${ui.ano} é sua.` : 'Você alcançou a meta do ano!'),
    parado && `${nome(parado)} espera desde ${MESES[mesDe(parado.inicio)].toLowerCase()} de ${anoDe(parado.inicio)}. Vamos voltar?`,
  ].filter(Boolean);
}
function maisDasLeituras() {
  const feitos = concluidos(), ultimo = [...feitos].sort((a, b) => b.termino.localeCompare(a.termino))[0], fila = quero().length;
  return [
    feitos.length > 9 && `Você já leu ${livros(feitos.length)}. Que orgulho!`,
    ultimo && `E aí, gostou de ${nome(ultimo)}?`,
    fila > 1 && `Tem ${livros(fila)} esperando em Quero ler. Eu cuido deles.`,
  ].filter(Boolean);
}
// Um favorito, sorteado a cada rodada de falas.
const PENSO = 'Ainda penso em ';
const doFavorito = () => { if ([...ditas].some((t) => t.startsWith(PENSO))) return []; const f = sorteado(estado.livros.filter((l) => l.favorito && l.termino)); return f ? [`${PENSO}${nome(f)}. Você também?`] : []; };

let atual = '', ditas = new Set();
export const temOutras = () => !estado.config.fala && (ehPompom() || dasLeituras().length > 1);
export function outraFala() {
  if (!ehPompom()) { ui.fala++; return; }
  // Metade das vezes fala das leituras; nada se repete antes de todas passarem.
  const suas = [...dasLeituras(), ...maisDasLeituras(), ...doFavorito()], novas = (ls) => ls.filter((t) => !ditas.has(t) && t !== atual);
  if (!novas([...suas, ...DO_POMPOM]).length) ditas = new Set();
  const a = novas(suas), b = novas(DO_POMPOM);
  atual = sorteado(a.length && (!b.length || Math.random() < 0.5) ? a : b.length ? b : suas); ditas.add(atual);
}
export function falaAtual() {
  if (estado.config.fala) return estado.config.fala;
  const suas = dasLeituras();
  if (!ehPompom()) return suas[ui.fala % suas.length];
  // Um comentário que deixou de valer (a página mudou, o livro terminou) dá lugar a outro.
  const vale = DO_POMPOM.includes(atual) || atual.startsWith(PENSO) || [...suas, ...maisDasLeituras()].includes(atual);
  if (!atual || !vale) outraFala();
  return atual;
}
