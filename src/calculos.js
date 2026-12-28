// Contas feitas a partir dos livros e das metas. Nada aqui é guardado.
import { estado, ui } from './dados/estado.js';
import { anoDe, decimal, hojeISO, livros, mesDe, MESES, plural, semAcento } from './util.js';

// Toda vez que um livro foi lido, contando as leituras anteriores: um livro relido, ou de volta a Quero ler, continua valendo no ano em que foi lido.
export const leituras = () => estado.livros.flatMap((l) => [...(l.leituras || []).map((r) => ({ ...l, quando: '', ...r })), ...(l.inicio ? [l] : [])]);
export const concluidos = () => leituras().filter((l) => l.termino);
export const lidos = () => concluidos().filter((l) => anoDe(l.termino) === ui.ano);
// Do mais recente ao mais antigo: anos com livros ou meta, o atual e o que está na tela.
export const anos = () => [...new Set([...leituras().map((l) => anoDe(l.termino || l.inicio)), ...concluidos().filter((l) => l.quando).map((l) => Number(l.quando)), ...Object.keys(estado.config.metas).map(Number), new Date().getFullYear(), ui.ano])].sort((a, b) => b - a);
// Ano sem meta própria usa a do ano anterior mais próximo.
export const semMeta = (ano) => estado.config.semMeta.includes(Number(ano)); // marcado como ano que não teve meta
export const metaDe = (ano) => { if (semMeta(ano)) return 0; const m = estado.config.metas, k = Object.keys(m).map(Number).filter((a) => a <= ano); return k.length ? m[Math.max(...k)] : 0; }; // 0 = nenhuma meta definida
// Quantos livros o ano pede se os escolhidos que faltam ler se somarem aos já lidos. 0 quando o número definido já basta, não existe ou é de um ano passado.
export const metaMaior = (ano) => {
  const m = metaDe(ano), precisa = concluidos().filter((l) => anoDe(l.termino) === ano).length + estado.livros.filter((l) => !l.termino && l.quando === String(ano)).length;
  return m && ano >= new Date().getFullYear() && precisa > m ? Math.min(precisa, 999) : 0;
};
export const passadosEmBranco = () => anos().filter((a) => a < new Date().getFullYear() && !estado.config.metas[a] && !semMeta(a));
export const porAno = () => { const m = contar(concluidos().map((l) => ({ ano: anoDe(l.termino) })), 'ano'); return m.sort((a, b) => b[0] - a[0]); };
// Quero ler: sem data nenhuma. O id começa pela hora do cadastro, então a ordem dele é a de chegada; aqui, do mais novo ao mais antigo.
export const chegada = (a, b) => (a.id < b.id ? -1 : 1);
export const quero = () => estado.livros.filter((l) => !l.inicio).sort((a, b) => chegada(b, a));
// Pelo ano em que a pessoa quer ler; sem previsão, por último.
export const porPrazo = (a, b) => (a.quando || '9999').localeCompare(b.quando || '9999');
export const planejados = (ano) => [...concluidos(), ...estado.livros.filter((l) => !l.termino)].filter((l) => l.quando === String(ano)).sort((a, b) => !!a.termino - !!b.termino || !a.inicio - !b.inicio || chegada(b, a));
// O quadro abre no ano atual; no fim do ano, se só o próximo tem livros escolhidos, abre nele.
export const anoPlano = () => { const a = new Date().getFullYear(); return ui.anoPlano || (!planejados(a).length && planejados(a + 1).length ? a + 1 : a); };
// Um livro na lixeira some da lista, mas guarda o lugar.
export const livrosDaLista = (l) => l.livros.map((id) => estado.livros.find((x) => x.id === id)).filter(Boolean);
export const resumoDaLista = (ls) => { const n = ls.filter((l) => l.termino || l.leituras?.some((r) => r.termino)).length; return `${livros(ls.length)}${n ? ` · ${plural(n, 'lido', 'lidos')}` : ''}`; };
export const lendo = () => estado.livros.filter((l) => l.inicio && !l.termino).sort((a, b) => b.inicio.localeCompare(a.inicio));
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
// Quantos livros a meta pediria até hoje; 0 fora do ano atual ou sem meta.
export function ritmoHoje(ano) {
  const h = new Date(); if (ano !== h.getFullYear()) return 0;
  const inicio = Date.UTC(ano, 0, 1), dia = (Date.UTC(ano, h.getMonth(), h.getDate()) - inicio) / 864e5 + 1;
  return Math.round((metaDe(ano) * dia) / ((Date.UTC(ano + 1, 0, 1) - inicio) / 864e5));
}
// Os marcados como favoritos vêm primeiro; depois, os 5 estrelas mais recentes.
export const favoritosDe = (ls) => ls.filter((l) => l.favorito || l.nota === 5).sort((a, b) => (b.favorito || 0) - (a.favorito || 0) || b.termino.localeCompare(a.termino));
// O que a administração vê desta conta: só contagens, sem nenhum título (ver resumos em firestore.rules).
export function numeros() {
  const ls = estado.livros.filter((l) => l.inicio || l.leituras), hoje = hojeISO(), notas = concluidos().filter((l) => l.nota), vistos = new Set(), quantos = (f) => ls.filter(f).length;
  return {
    livros: ls.length, lendo: lendo().length, media: notas.length ? notas.reduce((s, l) => s + l.nota, 0) / notas.length : 0, porAno: Object.fromEntries(porAno()),
    revisar: {
      autor: quantos((l) => !l.autor), nota: quantos((l) => l.termino && !l.nota), genero: quantos((l) => !l.genero), formato: quantos((l) => !l.formato),
      repetido: quantos((l) => { const k = `${semAcento(l.titulo)}|${l.inicio}`; return vistos.has(k) || !vistos.add(k); }),
      futuro: quantos((l) => l.inicio > hoje || l.termino > hoje), parado: quantos((l) => l.inicio && !l.termino && Date.parse(hoje) - Date.parse(l.inicio) > 60 * 864e5),
    },
  };
}
// Anos que um livro pode ter como meta: para ler, deste ano em diante; para quem já leu ou está lendo, também os passados.
export function anosDaMeta(quer, atual, lidoEm) {
  const hoje = new Date().getFullYear(), primeiro = quer ? hoje : Math.min(...anos(), lidoEm || hoje), lista = [];
  for (let a = hoje + 3; a >= primeiro; a--) lista.push(a);
  if (quer) lista.reverse();
  if (atual && !lista.includes(Number(atual))) lista.push(Number(atual));
  return [['', quer ? 'Sem previsão' : 'Nenhum ano'], ...lista.map((a) => [a, a])].map(([v, t]) => `<option value="${v}" ${String(v) === String(atual || '') ? 'selected' : ''}>${t}</option>`).join('');
}
