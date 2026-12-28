// A planta da meta: cresce uma fase a cada 10% e só floresce por inteiro com a meta cumprida.
// Cada imagem tem duas metades: a planta no vaso e os brilhos, que se mexem separados (ver .planta em estilo.css).
import { lidos, metaDe, semMeta } from './calculos.js';
import { ui } from './dados/estado.js';
import { livros } from './util.js';

const FASES = ['um broto', 'um botão', 'de olhos abertos', 'sorrindo', 'acenando', 'rindo', 'com uma flor', 'com um laço', 'com flores no vaso', 'quase toda florida', 'toda florida'];
/** Arredonda para baixo: 100% só aparece com a meta cumprida. */
export const avanco = (n, meta) => (meta ? Math.min(100, Math.floor((n * 100) / meta)) : 0);
export function quadroPlanta() {
  const n = lidos().length, meta = metaDe(ui.ano), p = avanco(n, meta), fase = Math.floor(p / 10), falta = meta - n;
  const lidosNoAno = `<p class="numero"><strong>${n}</strong> ${meta ? `de ${livros(meta)}` : n === 1 ? 'livro' : 'livros'}</p>`;
  const texto = lidosNoAno + (!meta ? (semMeta(ui.ano) ? '<p class="suave">Ano sem meta</p>' : '<button class="botao claro" type="button" data-acao="irMetas">Definir meta do ano</button>')
    : `<p class="suave">${falta > 0 ? `${falta === 1 ? 'Falta' : 'Faltam'} ${falta}.` : 'Meta alcançada!'}</p><button class="ligacao" type="button" data-acao="irMetas">Mudar meta</button>`);
  return `<div class="cartao planta"><div class="vaso" data-fase="${fase}" style="--desenho:url(/img/planta/${fase * 10}.webp)" role="img" aria-label="Planta da meta: ${FASES[fase]}"><i class="brilhos"></i><i class="pe"></i><i class="folhas"></i></div>
    <div class="sobre-planta"><h2>${meta ? 'Meta' : 'Leituras'} de ${ui.ano}</h2>${meta ? `<span class="plaquinha" role="progressbar" aria-label="Avanço da meta" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}"><b>${p}%</b></span>` : ''}${texto}</div></div>`;
}
