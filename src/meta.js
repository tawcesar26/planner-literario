// O card Meta do ano, com ou sem a planta que cresce uma fase a cada 10% e só floresce por inteiro com a meta cumprida.
// Cada imagem da planta tem duas metades: o vaso com a planta e os brilhos, que se mexem separados (ver .planta em estilo.css).
import { lidos, metaDe, ritmoHoje, semMeta } from './calculos.js';
import { ui } from './dados/estado.js';
import { livros } from './util.js';

const FASES = ['um broto', 'um botão', 'de olhos abertos', 'sorrindo', 'acenando', 'rindo', 'com uma flor', 'com um laço', 'com flores no vaso', 'quase toda florida', 'toda florida'];
/** As partes que os dois cards têm em comum. O risco na barra é onde a pessoa estaria hoje, no ritmo da meta. */
function partes() {
  const n = lidos().length, meta = metaDe(ui.ano), falta = meta - n, ritmo = falta > 0 ? ritmoHoje(ui.ano) : 0;
  return {
    n, meta, titulo: `<h2>${meta ? 'Meta' : 'Leituras'} de ${ui.ano}</h2>`,
    numero: `<p class="numero"><strong>${n}</strong> ${meta ? `de ${livros(meta)}` : n === 1 ? 'livro' : 'livros'}</p>`,
    resto: !meta ? (semMeta(ui.ano) ? '<p class="suave">Ano sem meta</p>' : '<button class="botao claro" type="button" data-acao="irMetas">Definir meta do ano</button>')
      : `<div class="progresso" role="progressbar" aria-label="Progresso da meta" aria-valuemin="0" aria-valuemax="${meta}" aria-valuenow="${Math.min(n, meta)}"><b style="width:${Math.min(100, (n / meta) * 100)}%"></b>${ritmo ? `<i style="left:${(ritmo / meta) * 100}%"></i>` : ''}</div><p class="suave">${falta > 0 ? `${falta === 1 ? 'Falta' : 'Faltam'} ${falta}.` : 'Meta alcançada!'}</p>`,
  };
}
export function metaSimples() {
  const { meta, titulo, numero, resto } = partes();
  return `<div class="cartao metas">${titulo}${numero}${resto}${meta ? '<button class="ligacao" type="button" data-acao="irMetas">Mudar meta</button>' : ''}</div>`;
}
export function metaComPlanta() {
  const { n, meta, titulo, numero, resto } = partes(), fase = meta ? Math.min(10, Math.floor((n * 10) / meta)) : 0;
  return `<div class="cartao planta">${titulo}<div class="vaso" data-fase="${fase}" style="--desenho:url(/img/planta/${fase * 10}.webp)" role="img" aria-label="Planta da meta: ${FASES[fase]}"><i class="brilhos"></i><i class="pe"></i><i class="folhas"></i></div><div class="sobre-planta">${numero}${resto}</div></div>`;
}
