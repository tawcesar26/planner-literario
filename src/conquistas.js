// As conquistas: quantos livros, autores e metas, e as medalhas de cada uma. Nada aqui é guardado.
import { concluidos, metaDe } from './calculos.js';
import { ui } from './dados/estado.js';
import { anoDe, livros, plural, semAcento } from './util.js';

export const METAIS = ['Bronze', 'Prata', 'Ouro', 'Diamante'];
const autores = (n) => plural(n, 'autor', 'autores'), anosTexto = (n) => plural(n, 'ano', 'anos');
/** Em cada conquista, `marcos` são as leituras que fizeram a conta subir, da mais antiga à mais nova: a décima abre a medalha de 10. */
export function conquistas() {
  const ls = concluidos().sort((a, b) => a.termino.localeCompare(b.termino)), doAno = ls.filter((l) => anoDe(l.termino) === ui.ano), vistos = new Set();
  // Um ano entra na conta no dia em que o livro que completou a meta foi terminado.
  const metas = [...new Set(ls.map((l) => anoDe(l.termino)))].flatMap((a) => { const m = metaDe(a), l = m && ls.filter((x) => anoDe(x.termino) === a)[m - 1]; return l ? [{ titulo: `Meta de ${a}: ${livros(m)}`, termino: l.termino }] : []; });
  return [
    { id: 'ano', nome: 'Livros no ano', niveis: [12, 24, 52, 100], unidade: livros, marcos: doAno, resumo: (n) => (n ? `${livros(n)} em ${ui.ano}.` : `Nenhum livro terminado em ${ui.ano}.`), passou: ui.ano < new Date().getFullYear() },
    { id: 'livros', nome: 'Livros lidos', niveis: [10, 50, 100, 250], unidade: livros, marcos: ls, resumo: (n) => (n ? `Você já leu ${livros(n)}.` : 'Você ainda não terminou nenhum livro.') },
    // O mesmo autor escrito com e sem acento, ou com maiúsculas diferentes, conta uma vez.
    { id: 'autores', nome: 'Autores diferentes', niveis: [10, 25, 50, 100], unidade: autores, marcos: ls.filter((l) => { const k = semAcento(l.autor || '').trim(); return k && !vistos.has(k) && vistos.add(k); }), resumo: (n) => (n ? `Você já leu ${plural(n, 'autor', 'autores diferentes')}.` : 'Nenhum autor ainda. Conta o autor preenchido em cada livro lido.') },
    { id: 'metas', nome: 'Metas alcançadas', niveis: [1, 3, 5, 10], unidade: anosTexto, marcos: metas, resumo: (n) => (n ? `Você já alcançou a meta em ${anosTexto(n)}.` : 'Você ainda não alcançou a meta de nenhum ano.') },
  ];
}
export const ganhas = (c) => c.niveis.filter((n) => c.marcos.length >= n).length;
/** O que falta para a próxima medalha, ou nada se todas foram ganhas. */
export function proxima(c) {
  const g = ganhas(c), alvo = c.niveis[g]; if (!alvo) return null;
  return { alvo, falta: alvo - c.marcos.length, primeira: !g };
}
export const faltam = (n, passou) => `${n === 1 ? (passou ? 'Faltou' : 'Falta') : passou ? 'Faltaram' : 'Faltam'} ${n}`;
