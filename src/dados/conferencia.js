// Confere o que veio de fora ou do banco antes de usar: as regras olham o tamanho das listas, mas não cada item dentro delas.
import { corValida } from '../aparencia.js';
import { BLOCOS } from '../blocos.js';

export const texto = (v, max) => String(v ?? '').trim().slice(0, max);
export const opcoes = (lista, padrao) => { const l = [...new Set(lista.map((x) => texto(x, 100)).filter(Boolean))].slice(0, 200); return l.length ? l : padrao; };
export const citacoes = (lista) => ({ itens: lista.map((c) => ({ texto: texto(c?.texto, 2000), fonte: texto(c?.fonte, 500) })).filter((c) => c.texto).slice(0, 1000) });
export const anosValidos = (metas) => Object.fromEntries(Object.entries(metas).map(([a, n]) => [a, Math.min(999, Math.round(Number(n)))]).filter(([a, n]) => /^\d{4}$/.test(a) && n > 0).slice(0, 200));
/** Anos marcados como sem meta, menos os que têm uma. */
export const anosSemMeta = (lista, anos) => [...new Set(lista.map(Number))].filter((a) => Number.isInteger(a) && a > 999 && a < 10000 && !anos[a]).slice(0, 200).sort();
/** Blocos que esta versão conhece, sem repetir. */
export function homeValida(lista) {
  const vistos = new Set();
  return lista.filter((b) => b && Object.hasOwn(BLOCOS, b.bloco) && ['meia', 'inteira'].includes(b.largura) && !vistos.has(b.bloco) && vistos.add(b.bloco)).map(({ bloco, largura }) => ({ bloco, largura }));
}
/** As cores de Personalizadas, guardadas junto das cores trocadas à mão; null se a pessoa ainda não tem. */
export const mesesProprios = (cores) => (Array.isArray(cores?.meses) ? mesesValidos(cores.meses, null) : null);
export const mesesValidos = (cores, padrao) => (cores.length === 12 ? cores.map((c) => (corValida(c) ? c : '')) : padrao);
