// Contas feitas a partir dos livros e das metas. Nada aqui é guardado.
import { estado, ui } from './dados/estado.js';
import { anoDe, decimal, mesDe, MESES } from './util.js';

export const concluidos = () => estado.livros.filter((l) => l.termino);
export const lidos = () => concluidos().filter((l) => anoDe(l.termino) === ui.ano);
// Do mais recente ao mais antigo: anos com livros ou meta, o atual e o que está na tela.
export const anos = () => [...new Set([...estado.livros.map((l) => anoDe(l.termino || l.inicio)), ...Object.keys(estado.config.metas).map(Number), new Date().getFullYear(), ui.ano])].sort((a, b) => b - a);
// Ano sem meta própria usa a do ano anterior mais próximo.
export const semMeta = (ano) => estado.config.semMeta.includes(Number(ano)); // marcado como ano que não teve meta
export const metaDe = (ano) => { if (semMeta(ano)) return 0; const m = estado.config.metas, k = Object.keys(m).map(Number).filter((a) => a <= ano); return k.length ? m[Math.max(...k)] : 0; }; // 0 = nenhuma meta definida
export const passadosEmBranco = () => anos().filter((a) => a < new Date().getFullYear() && !estado.config.metas[a] && !semMeta(a));
export const porAno = () => { const m = contar(concluidos().map((l) => ({ ano: anoDe(l.termino) })), 'ano'); return m.sort((a, b) => b[0] - a[0]); };
export const lendo = () => estado.livros.filter((l) => !l.termino).sort((a, b) => b.inicio.localeCompare(a.inicio));
export const media = (ls) => {
  const n = ls.filter((l) => l.nota);
  return n.length ? decimal(n.reduce((s, l) => s + l.nota, 0) / n.length) : '–';
};
export const contar = (ls, campo) => {
  const m = new Map();
  ls.forEach((l) => l[campo] && m.set(l[campo], (m.get(l[campo]) || 0) + 1));
  return [...m].sort((a, b) => b[1] - a[1]);
};
export const porMes = () => MESES.map((_, i) => lidos().filter((l) => mesDe(l.termino) === i).length);
// Os marcados como favoritos vêm primeiro; depois, os 5 estrelas mais recentes.
export const favoritosDe = (ls) => ls.filter((l) => l.favorito || l.nota === 5).sort((a, b) => (b.favorito || 0) - (a.favorito || 0) || b.termino.localeCompare(a.termino));
