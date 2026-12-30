// A meta do ano: o card do Início e, em Conquistas, o cacto que cresce uma fase a cada 10% e só floresce por inteiro com a meta cumprida.
// O cacto tem nome e, em cada fase, um movimento só dela (ver .caco em estilo.css).
import { lidos, metaDe, ritmoHoje, semMeta } from './calculos.js';
import { estado, ui } from './dados/estado.js';
import { faltam } from './conquistas.js';
import { esc, livros } from './util.js';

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
/** O card Meta do ano, do Início. */
export function metaDoAno() {
  const { titulo, numero, resto } = partes();
  return `<div class="cartao metas">${titulo}${numero}${resto}</div>`;
}
/** As peças do cacto, de trás para a frente: o vaso fica parado, e braços, rosto, laço e flores se mexem cada um do seu jeito. */
const desenho = (fase, nome) => `<div class="caco" data-fase="${fase}" style="--desenho:url(/img/cacto-partes/${fase * 10}.webp)" role="img" aria-label="${nome}, o cacto da meta: ${CACTO[fase]}"><i class="brilho"></i><i class="brilho outro"></i><span class="tudo"><i class="pote"></i><span class="mexe"><i class="braco"></i><i class="braco direito"></i><i class="corpo"></i><i class="olhos"></i><i class="boca"></i><i class="flores"></i></span><i class="laco"></i></span><i class="riscos"></i></div>`;
const nomeSeguro = () => esc(estado.config.cacto);
/** O quadro do cacto. No ano atual, diz também quantos livros faltam para ele mudar. */
export function quadroDoCacto() {
  const { n, meta, titulo, numero, resto } = partes(), fase = faseDe(n, meta), falta = meta - n, nome = nomeSeguro();
  // Numa meta pequena, um livro pode pular fases: vale a fase em que ele deixa o cacto.
  const mais = Math.ceil(((fase + 1) * meta) / 10) - n, passou = ui.ano < new Date().getFullYear();
  const texto = falta <= 0 ? `Meta alcançada! ${nome} floresceu por inteiro.` : passou ? `${faltam(falta, true)}.` : mais >= falta ? `${faltam(falta)} para ${nome} florescer por inteiro.` : `${faltam(falta)}. Com mais ${mais}, ${nome} ${GANHA[faseDe(n + mais, meta)]}.`;
  return `<div class="faixa cacto"><button class="cacto-e-nome" type="button" data-acao="fasesDoCacto" aria-haspopup="dialog">${desenho(fase, nome)}<strong>${nome}</strong><small>Ver fases</small></button><div class="sobre-cacto">${titulo}${numero}${meta ? `<div class="progresso" role="progressbar" aria-label="Progresso da meta" aria-valuemin="0" aria-valuemax="${meta}" aria-valuenow="${Math.min(n, meta)}"><b style="width:${Math.min(100, (n / meta) * 100)}%"></b></div><p>${texto}</p>` : resto}</div></div>`;
}
/** Todas as fases, para a janela que mostra o cacto do broto à última flor. Uma meta pequena pula fases: nelas, `livros` fica vazio. */
export function fasesDoCacto() {
  const { n, meta } = partes(), atual = faseDe(n, meta);
  return CACTO.map((jeito, fase) => {
    const l = Math.ceil((fase * meta) / 10), quando = fase === 0 ? 'Começo da meta' : fase === 10 ? 'Meta alcançada' : `${fase * 10}% da meta`;
    return { fase, jeito: jeito[0].toUpperCase() + jeito.slice(1), quando: fase && meta && faseDe(l, meta) === fase ? `${quando}: ${livros(l).replace(' ', '\u00a0')}` : quando, atual: fase === atual, desenho: desenho(fase, nomeSeguro()) };
  });
}
