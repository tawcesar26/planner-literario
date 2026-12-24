// Metas de cada ano.
import { anos, metaDe, passadosEmBranco, semMeta } from '../calculos.js';
import { Banco } from '../dados/banco.js';
import { estado } from '../dados/estado.js';
import { cabeca } from '../pecas.js';
import { tela } from '../util.js';

export function metas() {
  const c = estado.config, todos = [...new Set([new Date().getFullYear() + 1, ...anos()])].sort((a, b) => b - a), brancos = passadosEmBranco().length;
  return `${cabeca('Metas', 'Quantos livros ler em cada ano. Cada mudança é salva na hora.')}
    <section class="cartao"><h2>Metas por ano</h2><div class="campos metas-ano">${todos.map((a) => `<div class="meta-ano"><label>${a}<input type="number" data-meta="${a}" min="1" max="999" value="${c.metas[a] ?? ''}" placeholder="${metaDe(a) || ''}" ${semMeta(a) ? 'disabled' : ''}></label><label class="marcar"><input type="checkbox" data-semmeta="${a}" aria-label="${a} sem meta" ${semMeta(a) ? 'checked' : ''}>Sem meta</label></div>`).join('')}</div>
      <p class="dica depois">Um ano em branco usa a meta do ano anterior. Marque “Sem meta” nos anos que não tiveram uma.</p>${brancos > 1 ? `<button class="ligacao" type="button" data-acao="semMetaPassados">Marcar “Sem meta” nos ${brancos} anos passados em branco</button>` : ''}</section>`;
}
/** Grava o número digitado sem refazer a tela, para quem está passando de um ano a outro não perder o campo. */
export function mostrarMetas() {
  Banco.observar();
  tela.querySelectorAll('[data-meta]').forEach((e) => { if (e !== document.activeElement) e.value = estado.config.metas[e.dataset.meta] ?? ''; e.placeholder = metaDe(Number(e.dataset.meta)) || ''; });
}
