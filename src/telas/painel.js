// Início: a página montada com os blocos escolhidos.
import { BLOCOS, modelos } from '../blocos.js';
import { anos, concluidos } from '../calculos.js';
import { estado, ui } from '../dados/estado.js';
import { cabeca, ICONES, seletorAno, vazio } from '../pecas.js';
import { livros } from '../util.js';

export function painel() {
  const { home } = estado.config, ed = ui.editarHome, fora = Object.keys(BLOCOS).filter((k) => !home.some(([b]) => b === k));
  const barra = (id, w, i) => `<div class="ferramentas"><span class="alca" title="Arraste para mudar de lugar">${ICONES.alca}<strong>${BLOCOS[id][0]}</strong></span>
    <button type="button" data-acao="subir" data-id="${id}" aria-label="Mover ${BLOCOS[id][0]} para antes" ${i ? '' : 'disabled'}>↑</button>
    <button type="button" data-acao="descer" data-id="${id}" aria-label="Mover ${BLOCOS[id][0]} para depois" ${i < home.length - 1 ? '' : 'disabled'}>↓</button>
    <button type="button" class="largura" data-acao="largura" data-id="${id}" aria-label="Largura de ${BLOCOS[id][0]}: ${w}">${w === 'meia' ? 'Meia' : 'Inteira'}</button>
    <button type="button" data-acao="ocultar" data-id="${id}" aria-label="Ocultar ${BLOCOS[id][0]}">×</button></div>`;
  return `
  ${cabeca('Minhas leituras', `${livros(concluidos().length)} desde ${Math.min(...anos())}`, `${seletorAno()}<button class="botao ${ed ? '' : 'claro'}" type="button" data-acao="editarHome">${ed ? 'Concluir' : 'Editar página'}</button>`)}
  ${ed ? `<section class="cartao"><h2>Começar por um modelo</h2>${modelos()}
    <h2 class="depois">Blocos ocultos</h2>${fora.length ? `<div class="linha">${fora.map((k) => `<button class="botao claro" type="button" data-acao="mostrar" data-id="${k}">+ ${BLOCOS[k][0]}</button>`).join('')}</div>` : vazio('Todos os blocos já estão na página.')}</section>` : ''}
  <div class="blocos ${ed ? 'editando' : ''}">${home.map(([id, w], i) => `<section class="bloco ${w}" data-bloco="${id}" aria-label="${BLOCOS[id][0]}">${ed ? barra(id, w, i) : ''}<div class="conteudo" ${ed ? 'inert' : ''}>${BLOCOS[id][1]()}</div></section>`).join('') || vazio('Sua página está vazia. Toque em Editar página para escolher os blocos.')}</div>`;
}
