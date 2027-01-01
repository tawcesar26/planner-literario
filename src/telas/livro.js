// Página de um livro: capa, dados, progresso e anotações.
import { anosDaMeta } from '../calculos.js';
import { Busca } from '../busca.js';
import { estado, guardarVisao, ui } from '../dados/estado.js';
import { Banco } from '../dados/banco.js';
import { terminar } from '../formulario.js';
import { duracao } from '../cronometro.js';
import { falta, tempoDe } from './leitura.js';
import { desenhar } from '../navegacao.js';
import { barraLeitura, capa, estrelas, ICONES, notaTexto, parteLida } from '../pecas.js';
import { $, anoDe, avisar, dataComAno, dias, esc, focar, guardarLeitura, hojeISO, interrompida, plural, tela } from '../util.js';

const achar = (id) => estado.livros.find((l) => l.id === id);
export const livroAberto = () => achar(location.hash.split('/')[2]);
export const abrirLivro = (id) => { ui.volta = { hash: location.hash || '#/painel', y: scrollY, id }; location.hash = `#/livro/${id}`; };
// Volta de verdade no histórico: com um endereço novo, o gesto de voltar do celular abriria o livro outra vez.
export const voltar = () => { if (ui.volta?.id === location.hash.split('/')[2]) history.back(); else location.replace('#/estante'); };

const dado = (rotulo, valor) => (valor ? `<div><dt>${rotulo}</dt><dd>${valor}</dd></div>` : '');
const paginas = (n) => plural(n.toLocaleString('pt-BR'), 'página', 'páginas');
const meta = (l) => `<div><dt><label for="meta-livro">${l.inicio ? 'Livro da meta de' : 'Quando quer ler'}</label></dt><dd><select class="ano" id="meta-livro" data-livro="${esc(l.id)}">${anosDaMeta(!l.inicio, l.quando, anoDe(l.termino))}</select></dd></div>`;
// O que o cronômetro da Leitura já marcou deste livro.
function doRelogio(l) {
  const { min, vezes, ritmo } = tempoDe(l), resta = !l.termino && falta(l);
  return min ? `${dado('Tempo lendo', `${duracao(min)} em ${plural(vezes, 'vez', 'vezes')}`)}${dado('Ritmo', ritmo && `${plural(ritmo, 'página', 'páginas')} por hora`)}${dado('Para terminar', resta && `cerca de ${duracao(resta)}`)}` : '';
}
// A porcentagem é só um jeito de digitar: o que fica guardado é sempre a página.
function progresso(l) {
  const campo = (k, rotulo) => `<input type="number" inputmode="numeric" min="${k === 'pagina' ? 0 : 1}" max="20000" data-progresso="${k}" aria-label="${rotulo}" value="${l[k] || (k === 'pagina' ? 0 : '')}" ${k === 'paginas' ? 'placeholder="total"' : ''}>`;
  const passo = (n, rotulo) => `<button class="botao claro" type="button" data-acao="andar" data-id="${n}" aria-label="${rotulo}">${n < 0 ? '−' : '+'}${Math.abs(n)}</button>`, pct = ui.porcento;
  const forma = (id, nome, rotulo, ativa) => `<button type="button" data-acao="medir" data-id="${id}" aria-label="${rotulo}" aria-pressed="${ativa}">${nome}</button>`;
  return `<section class="cartao"><div class="titulo-bloco"><h2>Progresso</h2><div class="alternar" role="group" aria-label="Digitar o progresso em">${forma('pagina', 'Página', 'Digitar a página', !pct)}${forma('porcento', '%', 'Digitar a porcentagem', pct)}</div></div>
    <div class="onde">${!pct ? `<span>Página</span>${campo('pagina', 'Página em que você está')}<span>de</span>${campo('paginas', 'Total de páginas')}<span class="passos-pagina">${passo(-10, 'Voltar 10 páginas')}${passo(10, 'Avançar 10 páginas')}</span>`
    : l.paginas ? `<span>Já li</span><input type="number" inputmode="numeric" min="0" max="100" data-progresso="porcento" aria-label="Porcentagem lida" value="${parteLida(l)}"><span>%</span><span class="passos-pagina">${passo(-5, 'Voltar 5%')}${passo(5, 'Avançar 5%')}</span>`
      : `<span>Páginas do livro</span>${campo('paginas', 'Total de páginas')}`}</div>
    ${l.paginas ? barraLeitura(l) : `<p class="dica">${pct ? 'Preencha quantas páginas o livro tem, só uma vez, para usar a porcentagem.' : 'Preencha o total de páginas para ver quanto falta.'}</p><button class="ligacao" type="button" data-acao="buscarTotal">Buscar o total na internet</button>`}
    <dl class="dados">${doRelogio(l)}${dado('Início', dataComAno(l.inicio))}${dado('Lendo há', plural(Math.max(1, dias({ inicio: l.inicio, termino: hojeISO() })), 'dia', 'dias'))}${dado('Página', pct && l.paginas && `${l.pagina || 0} de ${l.paginas}`)}${dado('Faltam', l.paginas && l.pagina ? paginas(l.paginas - l.pagina) : '')}${meta(l)}</dl></section>`;
}
function historico(l) {
  if (!l.leituras?.length) return '';
  const linha = (r, i) => `<li><div><strong>${dataComAno(r.inicio)}${r.termino ? ` a ${dataComAno(r.termino)}` : ''}</strong><small>${[r.termino ? plural(dias(r), 'dia', 'dias') : `Interrompida${r.pagina ? ` na página ${Number(r.pagina)}` : ''}`, r.nota && `★ ${notaTexto(r.nota)}`, r.quando && `Meta de ${esc(r.quando)}`].filter(Boolean).join(' · ')}</small></div>
    <span><button class="ligacao" type="button" data-acao="voltarLeitura" data-id="${i}" aria-label="Voltar para esta leitura, de ${dataComAno(r.inicio)}">Voltar para esta</button> <button class="ligacao" type="button" data-acao="apagarLeitura" data-id="${i}" aria-label="Apagar a leitura de ${dataComAno(r.inicio)}">Apagar</button></span></li>`;
  return `<section class="cartao historico"><h2>Leituras anteriores</h2><ul>${l.leituras.map(linha).reverse().join('')}</ul></section>`;
}
function emListas(l) {
  const ls = estado.listas.filter((x) => x.livros.includes(l.id));
  return `<section class="cartao historico"><div class="titulo-bloco"><h2>Listas</h2><button class="ligacao" type="button" data-acao="porEmListas" data-id="${esc(l.id)}">Pôr em listas</button></div>${ls.length ? `<p class="etiquetas">${ls.map((x) => `<a class="etiqueta" href="#/lista/${esc(x.id)}">${esc(x.nome)}</a>`).join('')}</p>` : '<p class="suave">Este livro não está em nenhuma lista.</p>'}</section>`;
}
export function livro() {
  const l = livroAberto(), volta = `<button class="ligacao volta" type="button" data-acao="voltar">${ICONES.esquerda}Voltar</button>`;
  if (!l) return `${volta}<div class="nada"><h2>Este livro não está mais na estante</h2><a class="botao" href="#/estante">Ver a estante</a></div>`;
  const etiquetas = [l.genero, l.formato, !l.inicio && l.quando ? `Para ${l.quando}` : ''].filter(Boolean);
  const principal = l.termino ? `<button class="botao" type="button" data-acao="reler" data-id="${esc(l.id)}">Ler de novo</button>` : l.inicio ? `<button class="botao" type="button" data-acao="lerAgora" data-id="${esc(l.id)}">Ler agora</button><button class="botao claro" type="button" data-acao="terminei" data-id="${esc(l.id)}">Terminei</button>` : `<button class="botao" type="button" data-acao="comecar" data-id="${esc(l.id)}">${interrompida(l) ? 'Continuar' : 'Começar'}</button>`;
  return `${volta}
  <header class="sobre-o-livro">${capa(l)}<div><span class="sobre">${l.termino ? 'Lido' : l.inicio ? 'Lendo' : 'Quero ler'}</span><h1>${esc(l.titulo)}</h1>${l.autor ? `<p class="suave">${esc(l.autor)}</p>` : ''}
    ${etiquetas.length ? `<p class="etiquetas">${etiquetas.map((e) => `<span class="etiqueta">${esc(e)}</span>`).join('')}</p>` : ''}${l.termino ? `<p>${estrelas(l.nota)}</p>` : ''}
    <div class="linha">${principal}<button class="botao claro vira-lapis" type="button" data-acao="editar" data-id="${esc(l.id)}">${ICONES.lapis}<span>Editar</span></button><button class="filtro" type="button" data-acao="favoritar" data-id="${esc(l.id)}" aria-pressed="${!!l.favorito}"><span aria-hidden="true">♥</span><span class="nome">Favorito</span></button></div></div></header>
  <div class="livro-partes">${l.inicio && !l.termino ? progresso(l) : `<section class="cartao"><h2>${l.termino ? 'Leitura' : 'Sobre o livro'}</h2><dl class="dados">${doRelogio(l)}${dado('Início', dataComAno(l.inicio))}${dado('Término', dataComAno(l.termino))}${dado('Tempo de leitura', l.termino && plural(dias(l), 'dia', 'dias'))}${dado('Tamanho', l.paginas && paginas(l.paginas))}${meta(l)}</dl></section>`}
    <section class="cartao"><h2><label for="anotacoes">Minhas anotações</label></h2><textarea id="anotacoes" data-livro="${esc(l.id)}" rows="6" maxlength="5000" placeholder="${l.termino ? 'O que ficou desta leitura?' : 'O que você quer lembrar?'}">${esc(l.anotacoes)}</textarea><p class="dica" id="situacao-anotacoes" role="status">Salva sozinho enquanto você escreve.</p></section>${historico(l)}${emListas(l)}</div>`;
}

/* ---------- ações ---------- */
// O que muda ao começar, terminar ou reler. Só isso volta ao desfazer: uma anotação escrita depois fica.
const DA_LEITURA = ['inicio', 'termino', 'nota', 'quando', 'pagina', 'leituras'];
/** Grava uma mudança de leitura e mostra o aviso com Desfazer. */
export function mudarLeitura(l, mudar, texto) {
  const antes = structuredClone(l); mudar(l); Banco.salvarLivro(l); desenhar();
  avisar(texto, ['Desfazer', () => {
    const x = achar(l.id); if (!x) return;
    DA_LEITURA.forEach((k) => { x[k] = antes[k]; }); Banco.salvarLivro(x); desenhar(); avisar('Desfeito.');
  }]);
}
// Atualiza o quadro sem trocar os campos: tocar em outro número ou no +10 logo depois de digitar funciona de primeira.
function mostrarProgresso(l) {
  const velho = tela.querySelector('.cartao:has(> .onde)'), novo = document.createElement('div'); novo.innerHTML = progresso(l);
  const campos = (e) => [...e.querySelectorAll('[data-progresso]')], nomes = (e) => campos(e).map((c) => c.dataset.progresso).join();
  if (!velho || nomes(velho) !== nomes(novo)) return desenhar();
  campos(velho).forEach((c, i) => { if (c !== document.activeElement) c.value = campos(novo)[i].value; });
  const depois = (e) => { const o = e.querySelector('.onde'), r = []; for (let s = o.nextElementSibling; s; s = s.nextElementSibling) r.push(s); return r; };
  const partes = depois(novo); depois(velho).forEach((e) => e.remove()); velho.append(...partes); Banco.observar();
}
export function andar(id, muda, digitou) {
  const l = achar(id); if (!l) return;
  Object.assign(l, muda);
  if (l.paginas) l.pagina = Math.min(l.pagina || 0, l.paginas);
  Banco.salvarLivro(l); if (digitou) mostrarProgresso(l); else desenhar();
  if (l.paginas && l.pagina === l.paginas) avisar('Última página! Terminou o livro?', ['Terminei', () => terminar(id)]);
}
export const mudarProgresso = (campo) => {
  const l = livroAberto(), n = Math.round(Number(campo.value));
  const pct = campo.dataset.progresso === 'porcento';
  if (!campo.checkValidity() || !Number.isFinite(n) || campo.value === '') { avisar(pct ? 'Use um número de 0 a 100.' : 'Confira o número de páginas.'); return desenhar(); }
  if (pct) return andar(l?.id, { pagina: Math.round((n * l.paginas) / 100) }, true);
  andar(l?.id, { [campo.dataset.progresso]: n }, true);
};

// Procura pelo título e autor, só quando a pessoa pede. O que ela já escreveu não é trocado.
export async function buscarTotal(botao) {
  const { id, titulo, autor } = livroAberto() || {}; if (!id) return;
  botao.disabled = true; botao.textContent = 'Buscando…';
  let n = 0, falhou = false;
  try { n = await Busca.paginasDe({ titulo, autor }); } catch { falhou = true; }
  if (n && achar(id) && !achar(id).paginas) { andar(id, { paginas: n }); return avisar(`${titulo}: ${paginas(n)}. Se a sua edição for outra, é só corrigir.`); }
  if (botao.isConnected) { botao.disabled = false; botao.textContent = 'Buscar o total na internet'; }
  if (!n) avisar(falhou ? 'Não consegui buscar agora. Tente de novo ou digite o total.' : 'Não encontrei o total deste livro. Digite uma vez, e ele fica guardado.');
}
export const medir = (forma) => { ui.porcento = forma === 'porcento'; guardarVisao(); desenhar(); $(`[data-acao="medir"][data-id="${forma}"]`)?.focus({ preventScroll: true }); };
export const passo = (n) => { const l = livroAberto(); if (l && ui.porcento) n = Math.sign(n) * Math.max(1, Math.round((Math.abs(n) * l.paginas) / 100)); if (l) andar(l.id, { pagina: Math.min(20000, Math.max(0, (l.pagina || 0) + n)) }); };
export function reler(id) {
  mudarLeitura(achar(id), (l) => { guardarLeitura(l); Object.assign(l, { inicio: hojeISO(), termino: '', nota: 0, quando: '', pagina: 0 }); }, 'Boa releitura! A leitura de antes está no histórico.');
  tela.focus({ preventScroll: true });
}
// Troca a leitura atual pela escolhida; a atual, se houver, vai para o histórico.
export function voltarLeitura(i) {
  const l = livroAberto(), r = l?.leituras?.[i]; if (!r) return;
  // Uma leitura sem terminar continua na meta em que o livro está agora.
  const quando = r.quando || (!r.termino && !l.termino && l.quando) || '';
  mudarLeitura(l, () => {
    l.leituras = l.leituras.filter((x) => x !== r); guardarLeitura(l);
    Object.assign(l, { inicio: r.inicio, termino: r.termino, nota: r.nota, quando, pagina: r.pagina || 0 });
  }, r.termino ? 'Leitura de volta, com as datas e a nota.' : 'Leitura de volta, de onde você parou.');
  tela.focus({ preventScroll: true });
}
export function apagarLeitura(i) {
  const l = livroAberto(), r = l?.leituras?.[i]; if (!r) return;
  mudarLeitura(l, () => { l.leituras = l.leituras.filter((x) => x !== r); }, 'Leitura apagada do histórico. Ela não conta mais nos totais.');
  tela.focus({ preventScroll: true });
}
// Só muda o ano da meta: a situação, as datas e a página continuam iguais.
export function mudarMeta(campo) {
  const l = achar(campo.dataset.livro); if (!l) return;
  l.quando = campo.value; if (l.quando) ui.anoPlano = Number(l.quando); // o quadro abre no ano em que a pessoa acabou de mexer
  Banco.salvarLivro(l);
  const maior = l.quando && Banco.aumentarMeta(Number(l.quando)); desenhar(); focar($('#meta-livro'));
  avisar(l.quando ? `${l.titulo} está na meta de ${l.quando}${maior ? `, que agora é de ${maior} livros` : ''}.` : `${l.titulo} saiu da meta.`);
}
export const favoritar = (id) => { const l = achar(id); l.favorito = !l.favorito; Banco.salvarLivro(l); desenhar(); };

// A anotação espera uma pausa na escrita para ser salva. Sair da tela, do campo ou do site salva na hora.
let espera = null;
export function guardarAnotacao() {
  if (!espera) return;
  const { id, texto, relogio } = espera, l = achar(id); clearTimeout(relogio); espera = null;
  if (!l || (l.anotacoes || '') === texto) return;
  l.anotacoes = texto; Banco.salvarLivro(l);
  const s = $('#situacao-anotacoes'); if (s) s.textContent = navigator.onLine ? 'Anotação salva.' : 'Sem internet: será salva quando a conexão voltar.';
}
export function anotar(campo) {
  clearTimeout(espera?.relogio);
  espera = { id: campo.dataset.livro, texto: campo.value.trim(), relogio: setTimeout(guardarAnotacao, 1200) };
  $('#situacao-anotacoes').textContent = 'Escrevendo…';
}
addEventListener('beforeunload', (e) => { if (espera) { guardarAnotacao(); e.preventDefault(); } });
