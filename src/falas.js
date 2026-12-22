// O que o mascote diz. O Conde Pompom, que é o padrão, sorteia as falas e troca sozinho; os outros seguem a ordem.
import { concluidos, lendo, lidos, metaDe, porPrazo, quero } from './calculos.js';
import { estado, ui } from './dados/estado.js';
import { daHora, DE_SEMPRE, TODAS } from './dialogos.js';
import { anoDe, livros, mesDe, MESES } from './util.js';

export const ehPompom = () => estado.config.mascote === 'img/icone.png';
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
  const [l] = lendo(), [proximo] = quero().sort(porPrazo), feitos = concluidos(), ultimo = [...feitos].sort((a, b) => b.termino.localeCompare(a.termino))[0], fila = quero().length;
  return [
    feitos.length > 9 && `Você já leu ${livros(feitos.length)}. Que orgulho!`,
    ultimo && `E aí, gostou de ${nome(ultimo)}?`,
    l && `Posso espiar uma página de ${nome(l)}?`,
    l && `Se ${nome(l)} fosse um petisco, que gosto teria?`,
    l && `Pensei em ${nome(l)} o dia todo. Vamos continuar?`,
    proximo && `${nome(proximo)} está fazendo charme na estante.`,
    fila > 1 && `Tem ${livros(fila)} esperando em Quero ler. Eu cuido deles.`,
  ].filter(Boolean);
}
const PENSO = 'Ainda penso em ';
const doFavorito = () => { const f = sorteado(estado.livros.filter((l) => l.favorito && l.termino)); return f && !recentes.some((t) => t.startsWith(PENSO)) ? [`${PENSO}${nome(f)}. Você também?`] : []; };

let atual = '', ditas = new Set(), recentes = [];
export const temOutras = () => !estado.config.fala && (ehPompom() || dasLeituras().length > 1);
export function outraFala() {
  if (!ehPompom()) { ui.fala++; return; }
  // As dele não se repetem antes de todas passarem; as das leituras podem voltar depois de outras 20.
  const nova = (t) => !ditas.has(t), dele = () => [...DE_SEMPRE, ...daHora()].filter(nova);
  if (!dele().length) ditas = new Set(recentes);
  const suas = [...dasLeituras(), ...maisDasLeituras(), ...doFavorito()].filter((t) => !recentes.includes(t)), agora = daHora().filter(nova), r = Math.random();
  atual = sorteado(suas.length && r < 0.3 ? suas : agora.length && r < 0.4 ? agora : dele());
  ditas.add(atual); recentes = [...recentes, atual].slice(-20);
}
export function falaAtual() {
  if (estado.config.fala) return estado.config.fala;
  const suas = dasLeituras();
  if (!ehPompom()) return suas[ui.fala % suas.length];
  // Um comentário que deixou de valer (a página mudou, o livro terminou) dá lugar a outro.
  const vale = TODAS.includes(atual) || atual.startsWith(PENSO) || [...suas, ...maisDasLeituras()].includes(atual);
  if (!atual || !vale) outraFala();
  return atual;
}
