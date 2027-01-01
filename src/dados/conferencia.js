// Confere o que veio de fora ou do banco antes de usar: as regras olham o tamanho das listas, mas não cada item dentro delas.
import { corValida } from '../aparencia.js';
import { BLOCOS } from '../blocos.js';
import { CAPAS_PRONTAS } from '../capas-prontas.js';
import { NOME_DO_CACTO } from './estado.js';

export const texto = (v, max) => String(v ?? '').trim().slice(0, max);
export const opcoes = (lista, padrao) => { const l = [...new Set(lista.map((x) => texto(x, 100)).filter(Boolean))].slice(0, 200); return l.length ? l : padrao; };
export const citacoes = (lista) => ({ itens: lista.map((c) => ({ texto: texto(c?.texto, 2000), fonte: texto(c?.fonte, 500) })).filter((c) => c.texto).slice(0, 1000) });
const ID = /^[\w-]{1,100}$/;
/** Listas de livros, sem repetir lista nem livro. */
export const listasValidas = (lista) => {
  const vistas = new Set();
  return lista.filter((l) => ID.test(l?.id) && texto(l.nome, 80) && !vistas.has(l.id) && vistas.add(l.id)).slice(0, 200)
    .map((l) => ({ id: l.id, nome: texto(l.nome, 80), descricao: texto(l.descricao, 300), livros: [...new Set(Array.isArray(l.livros) ? l.livros.filter((x) => ID.test(x)) : [])].slice(0, 1000) }));
};
const inteiro = (v, de, ate) => Number.isInteger(v) && v >= de && v <= ate;
/** O que o relógio da Leitura marcou, em ordem de dia e sem repetir. */
export const temposValidos = (lista) => {
  const vistos = new Set();
  return (Array.isArray(lista) ? lista : []).filter((t) => ID.test(t?.id) && ID.test(t.livro) && /^[12]\d{3}-\d{2}-\d{2}$/.test(t.dia) && inteiro(t.minutos, 1, 1440) && inteiro(t.de, 0, 20000) && inteiro(t.ate, 0, 20000) && !vistos.has(t.id) && vistos.add(t.id))
    .map(({ id, livro, dia, minutos, de, ate }) => ({ id, livro, dia, minutos, de, ate })).sort((a, b) => a.dia.localeCompare(b.dia));
};
export const anosValidos = (metas) => Object.fromEntries(Object.entries(metas).map(([a, n]) => [a, Math.min(999, Math.round(Number(n)))]).filter(([a, n]) => /^\d{4}$/.test(a) && n > 0).slice(0, 200));
/** Anos marcados como sem meta, menos os que têm uma. */
export const anosSemMeta = (lista, anos) => [...new Set(lista.map(Number))].filter((a) => Number.isInteger(a) && a > 999 && a < 10000 && !anos[a]).slice(0, 200).sort();
/** Blocos que esta versão conhece, sem repetir. metaSimples é o card Meta do ano sem desenho, de quando havia dois: hoje é o mesmo bloco. */
export function homeValida(lista) {
  const vistos = new Set();
  return lista.filter(Boolean).map(({ bloco, largura }) => ({ bloco: bloco === 'metaSimples' ? 'meta' : bloco, largura })).filter((b) => Object.hasOwn(BLOCOS, b.bloco) && ['meia', 'inteira'].includes(b.largura) && !vistos.has(b.bloco) && vistos.add(b.bloco));
}
/** As cores de Personalizadas, guardadas junto das cores trocadas à mão; null se a pessoa ainda não tem. */
export const mesesProprios = (cores) => (Array.isArray(cores?.meses) ? mesesValidos(cores.meses, null) : null);
export const mesesValidos = (cores, padrao) => (cores.length === 12 ? cores.map((c) => (corValida(c) ? c : '')) : padrao);
/** O nome do cacto, guardado junto das cores; em branco, volta a ser o de sempre. */
export const nomeDoCacto = (v) => (typeof v === 'string' && texto(v, 20).trim()) || NOME_DO_CACTO;
const ENVIADA = /^enviada:[\w-]{1,100}$/;
/** Capa, foto e frase do quadro Perfil, guardadas junto das cores; `antes` são imagens trocadas que ainda faltam apagar. null se a pessoa nunca o editou. */
export const perfilValido = (p) => (p && typeof p === 'object' && !Array.isArray(p) ? {
  capa: Object.hasOwn(CAPAS_PRONTAS, p.capa) || ENVIADA.test(p.capa) ? p.capa : 'estante', foto: ENVIADA.test(p.foto) ? p.foto : '', frase: texto(p.frase, 80),
  antes: (Array.isArray(p.antes) ? p.antes : []).filter((c) => ENVIADA.test(c)).slice(-20),
} : null);
/** Todas as imagens enviadas que um perfil usa ou ainda guarda. */
export const imagensDoPerfil = (p) => (p ? [p.capa, p.foto, ...p.antes].filter((c) => ENVIADA.test(c)) : []);
