// O card Meta do ano, com ou sem a planta que cresce uma fase a cada 10% e só floresce por inteiro com a meta cumprida.
// Em Conquistas, quem cresce do mesmo jeito é o cacto, que tem nome e, em cada fase, um movimento só dela (ver .caco em estilo.css).
// Cada imagem da planta tem duas metades: o vaso com a planta e os brilhos, que se mexem separados (ver .planta em estilo.css).
import { lidos, metaDe, ritmoHoje, semMeta } from './calculos.js';
import { estado, ui } from './dados/estado.js';
import { faltam } from './conquistas.js';
import { ICONES } from './pecas.js';
import { esc, livros } from './util.js';

const FASES = ['um broto', 'um botão', 'de olhos abertos', 'sorrindo', 'acenando', 'rindo', 'com uma flor', 'com um laço', 'com flores no vaso', 'quase toda florida', 'toda florida'];
const CACTO = ['um broto', 'um cacto pequeno', 'de olhos abertos', 'sorrindo', 'acenando', 'de braços abertos', 'com uma flor', 'com uma flor e um laço', 'com duas flores e um laço', 'com flores na cabeça', 'todo florido'];
// O que o cacto ganha ao chegar a cada fase, depois da primeira.
const GANHA = ['', 'vira um cacto', 'abre os olhos', 'começa a sorrir', 'ganha um braço', 'ganha outro braço', 'ganha uma flor', 'ganha um laço', 'ganha outra flor', 'ganha flores na cabeça'];
const faseDe = (n, meta) => (meta ? Math.min(10, Math.floor((n * 10) / meta)) : 0);
/** As partes que os cards têm em comum. O risco na barra é onde a pessoa estaria hoje, no ritmo da meta. */
function partes() {
  const n = lidos().length, meta = metaDe(ui.ano), falta = meta - n, ritmo = falta > 0 ? ritmoHoje(ui.ano) : 0;
  return {
    n, meta, titulo: `<h2>${meta ? 'Meta' : 'Leituras'} de ${ui.ano}</h2>`,
    numero: `<p class="numero"><strong>${n}</strong> ${meta ? `de ${livros(meta)}` : n === 1 ? 'livro' : 'livros'}</p>`,
    resto: !meta ? (semMeta(ui.ano) ? '<p class="suave">Ano sem meta</p>' : '<button class="botao claro" type="button" data-acao="irMetas">Definir meta</button>')
      : `<div class="progresso" role="progressbar" aria-label="Progresso da meta" aria-valuemin="0" aria-valuemax="${meta}" aria-valuenow="${Math.min(n, meta)}"><b style="width:${Math.min(100, (n / meta) * 100)}%"></b>${ritmo ? `<i style="left:${(ritmo / meta) * 100}%"></i>` : ''}</div><p class="suave">${falta > 0 ? `${faltam(falta)}.` : 'Meta alcançada!'}</p>`,
  };
}
export function metaSimples() {
  const { meta, titulo, numero, resto } = partes();
  return `<div class="cartao metas">${titulo}${numero}${resto}${meta ? '<button class="ligacao" type="button" data-acao="irMetas">Mudar meta</button>' : ''}</div>`;
}
export function metaComPlanta() {
  const { n, meta, titulo, numero, resto } = partes(), fase = faseDe(n, meta);
  return `<div class="cartao planta">${titulo}<div class="vaso" data-fase="${fase}" style="--desenho:url(/img/planta/${fase * 10}.webp)" role="img" aria-label="Planta da meta: ${FASES[fase]}"><i class="brilhos"></i><i class="pe"></i><i class="folhas"></i></div><div class="sobre-planta">${numero}${resto}</div></div>`;
}
/** As peças do cacto, de trás para a frente: o vaso fica parado, e braços, rosto, laço e flores se mexem cada um do seu jeito. */
const desenho = (fase, nome) => `<div class="caco" data-fase="${fase}" style="--desenho:url(/img/cacto-partes/${fase * 10}.webp)" role="img" aria-label="${nome}, o cacto da meta: ${CACTO[fase]}"><i class="brilho"></i><i class="brilho outro"></i><span class="tudo"><i class="pote"></i><span class="mexe"><i class="braco"></i><i class="braco direito"></i><i class="corpo"></i><i class="olhos"></i><i class="boca"></i><i class="flores"></i></span><i class="laco"></i></span><i class="riscos"></i></div>`;
/** O cacto de Conquistas. No ano atual, diz também quantos livros faltam para ele mudar. */
export function metaComCacto() {
  const { n, meta, titulo, numero, resto } = partes(), fase = faseDe(n, meta), falta = meta - n, nome = esc(estado.config.cacto);
  // Numa meta pequena, um livro pode pular fases: vale a fase em que ele deixa o cacto.
  const mais = Math.ceil(((fase + 1) * meta) / 10) - n, passou = ui.ano < new Date().getFullYear();
  const texto = falta <= 0 ? `Meta alcançada! ${nome} floresceu por inteiro.` : passou ? `${faltam(falta, true)}.` : mais >= falta ? `${faltam(falta)} para ${nome} florescer por inteiro.` : `${faltam(falta)}. Com mais ${mais}, ${nome} ${GANHA[faseDe(n + mais, meta)]}.`;
  return `<div class="faixa cacto"><div class="cacto-e-nome">${desenho(fase, nome)}<button class="ligacao" type="button" data-acao="nomearCacto" aria-haspopup="dialog" aria-label="${nome}. Mudar o nome do cacto" title="Mudar o nome">${nome}${ICONES.lapis}</button></div><div class="sobre-cacto">${titulo}${numero}${meta ? `<div class="progresso" role="progressbar" aria-label="Progresso da meta" aria-valuemin="0" aria-valuemax="${meta}" aria-valuenow="${Math.min(n, meta)}"><b style="width:${Math.min(100, (n / meta) * 100)}%"></b></div><p>${texto}</p>` : resto}</div></div>`;
}
