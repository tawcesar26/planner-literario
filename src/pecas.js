// Pedaços de tela usados em mais de um lugar.
import { corMes } from './aparencia.js';
import { anos, livrosDaLista, porMes, resumoDaLista } from './calculos.js';
import { ui } from './dados/estado.js';
import { enderecoDaCapa, idDaCapa } from './dados/capas.js';
import { dataComAno, esc, interrompida, livros, MESES } from './util.js';

const icone = (d) => `<svg class="icone" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const ICONES = {
  esquerda: icone('<path d="m15 5-7 7 7 7"/>'), direita: icone('<path d="m9 5 7 7-7 7"/>'), abaixo: icone('<path d="m6 9 6 6 6-6"/>'),
  grade: icone('<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>'),
  lupa: icone('<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>'),
  lapis: icone('<path d="M4 20l1-4.500L16.500 4a2 2 0 0 1 3 0l.5.5a2 2 0 0 1 0 3L8.500 19zM14 6.500l3.500 3.500"/>'),
  alca: icone('<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/>'),
  tabela: icone('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  ajustes: icone('<path d="M4 8h9M19 8h1M4 16h1M11 16h9"/><circle cx="16" cy="8" r="2.800"/><circle cx="8" cy="16" r="2.800"/>'),
  // Do painel Mais, no celular.
  leitura: icone('<path d="M7 3.500h10M7 20.500h10M8.500 3.500c0 5 7 5.500 7 8.500s-7 3.500-7 8.500M15.500 3.500c0 5-7 5.500-7 8.500s7 3.500 7 8.500"/>'),
  listas: icone('<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01"/>'), conquistas: icone('<circle cx="12" cy="9" r="5.500"/><path d="m8.500 13.500-1.500 7 5-2.500 5 2.500-1.500-7"/>'),
  metas: icone('<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><path d="M12 12h.01"/>'), personalizar: icone('<path d="M4 20c3 0 4-1 4-3a2.500 2.500 0 0 1 5 0c0 2.500-3 4-9 3zM11.500 14 20 4.500"/>'),
  conta: icone('<circle cx="12" cy="8" r="4"/><path d="M4.500 20c1-4 4-5.500 7.500-5.500s6.500 1.500 7.500 5.500"/>'), admin: icone('<path d="M12 3.500 5 6v5.500c0 4.500 3 7.500 7 9 4-1.500 7-4.500 7-9V6zM9 12l2 2 4-4"/>'),
  pequena: icone('<rect x="9" y="7.5" width="6" height="9" rx="1.500"/>'), media: icone('<rect x="7" y="5" width="10" height="14" rx="1.500"/>'), grande: icone('<rect x="5.5" y="2.5" width="13" height="19" rx="1.500"/>'),
};
export const cabeca = (titulo, sub, controles = '') => `<header class="cabeca"><div><h1>${titulo}</h1><p class="suave">${sub}</p></div>${controles ? `<div class="controles">${controles}</div>` : ''}</header>`;
export const segmentos = (acao, rotulo, itens, atual) => `<div class="alternar" role="group" aria-label="${rotulo}">${itens.map(([k, t, nome]) => `<button type="button" data-acao="${acao}" data-id="${k}" aria-pressed="${k === atual}" ${nome ? `aria-label="${nome}" title="${nome}"` : ''}>${t}</button>`).join('')}</div>`;
// Sem imagem, a capa mostra a inicial do título, sem contar o artigo. Com data-capa, capas.js busca a imagem e troca.
const inicial = (t) => (t.replace(/^(os?|as?|uma?)\s+/i, '').trim()[0] || '?').toUpperCase();
export const capa = (l) => (enderecoDaCapa(l.capa) ? `<img class="capa" src="${esc(enderecoDaCapa(l.capa))}" data-titulo="${esc(l.titulo)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
  : `<span class="capa tom${[...l.titulo].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 9973, 7) % 4}" ${idDaCapa(l.capa) ? `data-capa="${esc(idDaCapa(l.capa))}" data-titulo="${esc(l.titulo)}"` : ''} aria-hidden="true">${esc(inicial(l.titulo))}</span>`);
// Capa que não carrega (link que saiu do ar, por exemplo) volta a mostrar a inicial.
document.addEventListener('error', (e) => { if (e.target.matches?.('img.capa')) e.target.outerHTML = capa({ titulo: e.target.dataset.titulo || '' }); }, true);
export const notaTexto = (n) => n.toLocaleString('pt-BR');
export const NOTAS = [5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1, 0.5];
export const nomeNota = (n) => `${notaTexto(n)} ${n > 1 ? 'estrelas' : 'estrela'}`;
/** Filtro de nota: cada nota sozinha, quem ficou sem nota e as faixas ("4+" é 4 ou mais). */
export const FILTRO_NOTA = [['', 'Nota'], ...NOTAS.map((n) => [String(n), nomeNota(n)]), ['sem', 'Sem nota'], ['4+', '4 ou mais'], ['3+', '3 ou mais']];
export const passaNota = (nota, f) => !f || (f === 'sem' ? !nota : f.endsWith('+') ? nota >= parseFloat(f) : nota === Number(f));
export const estrelas = (n) => (n ? `<span class="estrelas" style="--parte:${n * 20}%" role="img" aria-label="Nota ${notaTexto(n)} de 5">★★★★★</span>` : '<span class="suave">Sem nota</span>');
export const parteLida = (l) => (l.paginas ? Math.min(100, Math.round(((l.pagina || 0) / l.paginas) * 100)) : 0);
export const barraLeitura = (l) => { const parte = parteLida(l); return `<div class="leitura"><div class="progresso" role="progressbar" aria-label="Progresso da leitura" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${parte}"><b style="width:${parte}%"></b></div><span>${parte}%</span></div>`; };
export const cartaoLivro = (l) => `<button class="livro" type="button" data-acao="livro" data-id="${esc(l.id)}" title="${esc(l.titulo)}">${capa(l)}${l.favorito ? '<span class="coracao" role="img" aria-label="Favorito">♥</span>' : ''}<strong>${esc(l.titulo)}</strong><span class="suave">${esc(l.autor)}</span>${l.termino ? estrelas(l.nota) : l.inicio ? `<span class="etiqueta">${l.pagina && l.paginas ? `${parteLida(l)}% lido` : `Desde ${dataComAno(l.inicio)}`}</span>` : l.quando ? `<span class="etiqueta">Para ${esc(l.quando)}</span>` : ''}</button>`;
export const botaoComecar = (l) => `<button class="botao claro" type="button" data-acao="comecar" data-id="${esc(l.id)}" aria-label="${interrompida(l) ? 'Continuar' : 'Começar'} ${esc(l.titulo)}">${interrompida(l) ? 'Continuar' : 'Começar'}</button>`;
// Quem está em Quero ler ganha o botão Começar embaixo da capa.
export const itemLivro = (l) => (l.inicio ? cartaoLivro(l) : `<div class="na-fila">${cartaoLivro(l)}${botaoComecar(l)}</div>`);
export const indicador = (rotulo, valor, extra = '') => `<div class="indicador"><span>${rotulo}</span><strong>${esc(valor)}</strong>${extra ? `<small>${esc(extra)}</small>` : ''}</div>`;
export const vazio = (t) => `<p class="suave">${t}</p>`;
export const barras = (itens, aviso = 'Ainda não há informação para mostrar.') => {
  if (!itens.some(([, n]) => n)) return vazio(aviso);
  const max = Math.max(...itens.map(([, n]) => n));
  return `<ul class="barras">${itens.map(([r, n]) => `<li><span>${esc(r)}</span><span>${n}</span><i><b style="width:${(n / max) * 100}%"></b></i></li>`).join('')}</ul>`;
};
export const colunas = () => {
  const v = porMes(), max = Math.max(...v, 1);
  return `<ol class="colunas">${v.map((n, i) => `<li style="${corMes(i)}" data-dica="${MESES[i]}: ${livros(n)}"><span class="valor">${n || ''}</span><i style="height:${(n / max) * 150}px"></i><span class="rotulo" aria-label="${MESES[i]}: ${livros(n)}"><b>${MESES[i][0]}</b>${MESES[i].slice(1, 3)}</span></li>`).join('')}</ol>`;
};
export const fileira = (ls, aviso) => (ls.length ? `<div class="fileira">${ls.map(cartaoLivro).join('')}</div>` : vazio(aviso));
export const seletorAno = (todos) => `<select class="ano" data-ano aria-label="Ano">${todos ? `<option value="0" ${ui.todos ? 'selected' : ''}>Todos os anos</option>` : ''}${anos().map((a) => `<option ${a === ui.ano && !(todos && ui.todos) ? 'selected' : ''}>${a}</option>`).join('')}</select>`;
/** Cada lista com as três primeiras capas (ou o lugar delas, vazio), a descrição e quantos livros tem. */
export const quadroListas = (ls) => `<ul class="listas">${ls.map((l) => { const dela = livrosDaLista(l); return `<li><a href="#/lista/${esc(l.id)}"><span class="leque" aria-hidden="true">${dela.slice(0, 3).map(capa).join('')}${'<span class="capa vazia"></span>'.repeat(Math.max(0, 3 - dela.length))}</span><span class="sobre-lista"><strong>${esc(l.nome)}</strong>${l.descricao ? `<span>${esc(l.descricao)}</span>` : ''}<small>${resumoDaLista(dela)}</small></span></a></li>`; }).join('')}</ul>`;
