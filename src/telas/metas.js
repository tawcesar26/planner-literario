// Metas de cada ano e as listas de gêneros e formatos.
import { anos, metaDe, passadosEmBranco, semMeta } from '../calculos.js';
import { estado } from '../dados/estado.js';
import { cabeca } from '../pecas.js';
import { esc } from '../util.js';

export function metas() {
  const c = estado.config, todos = [...new Set([new Date().getFullYear() + 1, ...anos()])].sort((a, b) => b - a), brancos = passadosEmBranco().length;
  const lista = (campo, titulo, novo) => `<div class="cartao"><h2>${titulo}</h2><div class="linha">${c[campo].map((g, i) => `<span class="etiqueta grande">${esc(g)}<button type="button" data-acao="remover" data-campo="${campo}" data-id="${i}" aria-label="Remover ${esc(g)}" ${c[campo].length === 1 ? 'disabled' : ''}>×</button></span>`).join('')}</div>
    <form class="somar" data-campo="${campo}"><input name="valor" aria-label="${novo}" placeholder="${novo}" autocomplete="off"><button class="botao claro">Adicionar</button></form></div>`;
  return `${cabeca('Metas e listas', 'Quanto ler em cada ano e as opções do formulário')}
    <section class="cartao"><h2>Metas por ano</h2><div class="campos metas-ano">${todos.map((a) => `<div class="meta-ano"><label>${a}<input type="number" data-meta="${a}" min="1" max="999" value="${c.metas[a] ?? ''}" placeholder="${metaDe(a) || ''}" ${semMeta(a) ? 'disabled' : ''}></label><label class="marcar"><input type="checkbox" data-semmeta="${a}" aria-label="${a} sem meta" ${semMeta(a) ? 'checked' : ''}>Sem meta</label></div>`).join('')}</div>
      <p class="dica depois">Um ano em branco usa a meta do ano anterior. Marque “Sem meta” nos anos que não tiveram uma.</p>${brancos > 1 ? `<button class="ligacao" type="button" data-acao="semMetaPassados">Marcar “Sem meta” nos ${brancos} anos passados em branco</button>` : ''}</section>
    <section class="dois">${lista('generos', 'Gêneros', 'Novo gênero')}${lista('formatos', 'Formatos', 'Novo formato')}</section>`;
}
