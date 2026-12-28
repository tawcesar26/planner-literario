// Listas: juntar livros do jeito que a pessoa quiser e na ordem dela. Ficam nos ajustes, que salvam a cada mudança e têm Desfazer.
import { semAcento, $, avisar, esc, focar, livros, tela } from '../util.js';
import { livrosDaLista } from '../calculos.js';
import { Banco } from '../dados/banco.js';
import { estado } from '../dados/estado.js';
import { desenhar } from '../navegacao.js';
import { desfazerAjuste } from '../pagina.js';
import { cabeca, capa, ICONES, notaTexto, quadroListas } from '../pecas.js';

const MAXIMO = 200, achar = (id) => estado.listas.find((l) => l.id === id);
const situacao = (l) => (l.termino ? 'Lido' : l.inicio ? 'Lendo' : 'Quero ler');

/* ---------- telas ---------- */
export const listas = () => `${cabeca('Listas', 'Junte livros do jeito que quiser.', '<button class="botao" type="button" data-acao="novaLista">Nova lista</button>')}
  ${estado.listas.length ? quadroListas(estado.listas) : '<div class="nada"><h2>Nenhuma lista ainda</h2><p class="suave">Um top 10, os melhores de suspense, os para emprestar…</p></div>'}`;
export function lista() {
  const l = achar(location.hash.split('/')[2]), volta = `<a class="ligacao volta" href="#/listas">${ICONES.esquerda}Listas</a>`;
  if (!l) return `${volta}<div class="nada"><h2>Esta lista não existe mais</h2><a class="botao" href="#/listas">Ver as listas</a></div>`;
  const ls = livrosDaLista(l), id = esc(l.id);
  const seta = (x, passo, rotulo, s, fim) => `<button type="button" data-acao="moverNaLista" data-id="${esc(x.id)}" data-faz="${passo}" aria-label="${rotulo} ${esc(x.titulo)}" ${fim ? 'disabled' : ''}>${s}</button>`;
  const item = (x, i) => `<li><span class="lugar">${i + 1}</span><button class="abrir" type="button" data-acao="livro" data-id="${esc(x.id)}">${capa(x)}<span><strong>${esc(x.titulo)}</strong><small>${esc([x.autor, situacao(x), x.termino && x.nota && `★ ${notaTexto(x.nota)}`].filter(Boolean).join(' · '))}</small></span></button>
    <span class="setas">${seta(x, -1, 'Subir', '↑', !i)}${seta(x, 1, 'Descer', '↓', i === ls.length - 1)}</span></li>`;
  return `${volta}${cabeca(esc(l.nome), esc(l.descricao) || livros(ls.length), `<button class="botao" type="button" data-acao="livrosDaLista" data-id="${id}">Escolher livros</button><button class="botao claro" type="button" data-acao="editarLista" data-id="${id}">Editar</button><button class="ligacao" type="button" data-acao="excluirLista" data-id="${id}">Excluir</button>`)}
  ${ls.length ? `<ol class="cartao ordem">${ls.map(item).join('')}</ol>` : '<div class="nada"><h2>Esta lista ainda não tem livros</h2></div>'}`;
}

/* ---------- janela ---------- */
export const janela = $('#lista');
const corpo = $('#lista-corpo'), erro = $('#erro-lista'), marcados = () => [...corpo.querySelectorAll(':checked')].map((c) => c.value);
let salvar = null;
/** `aoSalvar` devolve o texto do erro, ou nada se deu certo. */
function abrir(titulo, html, aoSalvar) {
  $('#lista-titulo').textContent = titulo; corpo.innerHTML = html; erro.textContent = ''; salvar = aoSalvar;
  if (!janela.open) janela.showModal();
  janela.scrollTop = 0;
}
$('#form-lista').addEventListener('submit', (e) => {
  e.preventDefault();
  const problema = salvar(); if (problema) { erro.textContent = problema; return; }
  janela.close(); desenhar();
});
corpo.addEventListener('input', (e) => {
  if (e.target.type !== 'search') return;
  const termo = semAcento(e.target.value.trim());
  corpo.querySelectorAll('.escolhas label').forEach((x) => { x.hidden = !semAcento(x.textContent).includes(termo); });
});
const trocar = (id, muda) => { estado.listas = estado.listas.map((l) => (l.id === id ? { ...l, ...muda(l) } : l)); };
const opcao = (id, nome, marcada, livro) => `<label class="${livro ? '' : 'sem-capa'}"><input type="checkbox" value="${esc(id)}" ${marcada ? 'checked' : ''}>${livro ? capa(livro) : ''}<span><strong>${esc(nome)}</strong>${livro ? `<small>${esc([livro.autor, situacao(livro)].filter(Boolean).join(' · '))}</small>` : ''}</span></label>`;

function formulario(l, aoSalvar) {
  abrir(l ? 'Editar lista' : 'Nova lista', `<div class="campos uma"><label>Nome<input name="nome" value="${esc(l?.nome)}" maxlength="80" autocomplete="off" placeholder="Top 10"></label><label>Descrição<input name="descricao" value="${esc(l?.descricao)}" maxlength="300" autocomplete="off" placeholder="Opcional"></label></div>`, () => {
    const campo = (k) => corpo.querySelector(`[name=${k}]`).value.trim(), nome = campo('nome');
    if (!nome) return 'Escreva o nome da lista.';
    return aoSalvar({ nome, descricao: campo('descricao') });
  });
  focar(corpo.querySelector('[name=nome]'));
}
function criar(ids, depois) {
  formulario(null, (dados) => {
    if (estado.listas.length >= MAXIMO) return `Dá para ter até ${MAXIMO} listas. Exclua uma para criar outra.`;
    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
    estado.listas = [...estado.listas, { id, ...dados, livros: ids }]; depois?.(id);
    return '';
  });
}

/* ---------- ações ---------- */
export const novaLista = () => criar([], (id) => { location.hash = `#/lista/${id}`; });
export const editarLista = (id) => { const l = achar(id); if (l) formulario(l, (dados) => { trocar(id, () => dados); }); };
export function escolherLivros(id) {
  const l = achar(id); if (!l) return;
  const todos = [...estado.livros].sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'));
  abrir('Escolher livros', todos.length ? `<input type="search" placeholder="Filtrar" aria-label="Filtrar livros" autocomplete="off"><div class="escolhas">${todos.map((x) => opcao(x.id, x.titulo, l.livros.includes(x.id), x)).join('')}</div>` : '<p class="suave">Cadastre um livro primeiro.</p>', () => {
    const m = marcados(), naTela = [...corpo.querySelectorAll('[type=checkbox]')].map((c) => c.value);
    // Quem já estava mantém o lugar, e os novos entram no fim. Um livro na lixeira continua guardado, para voltar ao mesmo lugar se for restaurado.
    trocar(id, ({ livros: antes }) => ({ livros: [...antes.filter((x) => (naTela.includes(x) ? m.includes(x) : Banco.guardados().has(x))), ...m.filter((x) => !antes.includes(x))] }));
  });
}
export function porEmListas(id) {
  if (!estado.listas.length) return criar([id]);
  abrir('Pôr em listas', `<div class="escolhas">${estado.listas.map((l) => opcao(l.id, l.nome, l.livros.includes(id))).join('')}</div><button class="ligacao depois" type="button" id="outra-lista">Criar outra lista</button>`, () => {
    const m = marcados();
    estado.listas = estado.listas.map((l) => { const tem = l.livros.includes(id), quer = m.includes(l.id); return tem === quer ? l : { ...l, livros: quer ? [...l.livros, id] : l.livros.filter((x) => x !== id) }; });
  });
  // O que já foi marcado é salvo antes de passar para a lista nova.
  $('#outra-lista').addEventListener('click', () => { salvar(); desenhar(); criar([id]); });
}
export function excluirLista(id) {
  const l = achar(id); if (!l) return;
  estado.listas = estado.listas.filter((x) => x.id !== id); Banco.observar();
  location.hash = '#/listas'; avisar(`A lista ${l.nome} foi excluída. Os livros continuam na estante.`, ['Desfazer', desfazerAjuste]);
}
export function moverNaLista(idLivro, passo) {
  const l = achar(location.hash.split('/')[2]); if (!l) return;
  const vizinho = livrosDaLista(l).map((x) => x.id), outro = vizinho[vizinho.indexOf(idLivro) + passo]; if (!outro) return;
  trocar(l.id, ({ livros: ids }) => ({ livros: ids.map((x) => (x === idLivro ? outro : x === outro ? idLivro : x)) })); desenhar();
  // Na ponta, a seta usada se apaga: o foco do teclado passa para a outra.
  if (!tela.contains(document.activeElement)) tela.querySelector(`[data-acao="moverNaLista"][data-id="${CSS.escape(idLivro)}"]:enabled`)?.focus({ preventScroll: true });
}
