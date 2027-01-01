// Qual tela aparece e como ela é desenhada.
import { aplicarCores } from './aparencia.js';
import { Conta } from './conta.js';
import { estado, ui } from './dados/estado.js';
import { Banco } from './dados/banco.js';
import { Admin } from './telas/admin.js';
import { conquistas } from './telas/conquistas.js';
import { estante } from './telas/estante.js';
import { estatisticas } from './telas/estatisticas.js';
import { Importar } from './telas/importar.js';
import { lista, listas } from './telas/listas.js';
import { leitura } from './telas/leitura.js';
import { livro } from './telas/livro.js';
import { metas } from './telas/metas.js';
import { painel } from './telas/painel.js';
import { personalizar } from './telas/personalizar.js';
import { continuar } from './pompom.js';
import { $, tela } from './util.js';

const ROTAS = { painel: [painel, 'Início'], estante: [estante, 'Estante'], livro: [livro, 'Livro'], listas: [listas, 'Listas'], lista: [lista, 'Lista'], estatisticas: [estatisticas, 'Estatísticas'], conquistas: [conquistas, 'Conquistas'], leitura: [leitura, 'Leitura'], personalizar: [personalizar, 'Personalizar'], metas: [metas, 'Metas'], conta: [() => Conta.secao(), 'Conta'], importar: [() => Importar.tela(), 'Trazer livros'], admin: [() => Admin.tela(), 'Administração'], entrar: [() => Conta.entrada(), 'Entrar'] };
// Sem conta liberada, só existe a entrada. Só o administrador abre a administração; sem planner próprio, é tudo o que ele vê.
// Esconder a tela não é proteção: as regras do banco conferem cada pedido.
export const rota = () => {
  const c = Banco.conta(), r = location.hash.replace('#/', '').split('/')[0];
  if (!c) return 'entrar';
  if (!c.temPlanner || (r === 'admin' && c.papel === 'admin')) return 'admin';
  return Object.hasOwn(ROTAS, r) && !['admin', 'entrar'].includes(r) ? r : 'painel';
};
export function cabecalho() {
  const c = estado.config, conta = Banco.conta();
  // Na abertura, ficam as cores da última visita, pintadas pelo index.html.
  if (Banco.fase() !== 'abrindo') {
    document.documentElement.dataset.tema = c.tema; aplicarCores(c.cores);
    document.documentElement.dataset.fonte = c.fonte; document.documentElement.dataset.cantos = c.cantos;
  }
  document.body.dataset.rota = rota(); document.body.classList.toggle('sem-planner', !conta?.temPlanner);
  Conta.menu(); Banco.observar();
  if (Banco.fase() === 'pronto' && conta.temPlanner) localStorage.setItem('bookie-aparencia', JSON.stringify({ tema: c.tema, fonte: c.fonte, estilo: document.documentElement.style.cssText }));
  document.title = `${ROTAS[rota()][1]} · Bookie`;
}
export function desenhar() {
  const foco = tela.contains(document.activeElement) ? document.activeElement.dataset : null;
  const rolagem = $('.abas')?.scrollLeft, rotaAntes = tela.dataset.rota, filas = [...tela.querySelectorAll('.fileira')].map((f) => [f.closest('[data-bloco]')?.dataset.bloco, f.scrollLeft]);
  ui.adiado = false; ui.emUso = null; $('#dica-grafico').hidden = true; cabecalho();
  // Enquanto os dados não chegam, só a abertura aparece: nada de mostrar dados antigos e trocar depois.
  const espera = Banco.fase() === 'abrindo';
  $('#abertura').classList.toggle('fora', !espera); $('.topo').inert = espera;
  const mascote = tela.querySelector(':is(.companhia, .castelo) .vivo'), noCastelo = !!tela.querySelector('.castelo'), falaAntes = tela.querySelector('.companhia p')?.textContent;
  tela.innerHTML = espera ? '' : Banco.fase() === 'semContato' ? '<div class="nada" role="alert"><h2>Não consegui buscar suas leituras</h2><p class="suave">Confira a internet deste aparelho.</p><button class="botao" type="button" data-acao="tentar">Tentar de novo</button></div>' : ROTAS[rota()][0]();
  if ((falaAntes && falaAntes === tela.querySelector('.companhia p')?.textContent) || (noCastelo && tela.querySelector('.castelo'))) continuar(mascote);
  document.querySelectorAll('.menu a').forEach((a) => (a.hash === `#/${{ livro: 'estante', lista: 'listas' }[rota()] || rota()}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  // Uma fila de livros rolada continua no mesmo ponto quando a tela é redesenhada.
  if (rotaAntes === rota()) filas.forEach(([b, x]) => { const f = b && x && tela.querySelector(`[data-bloco="${b}"] .fileira`); if (f) f.scrollLeft = x; });
  tela.dataset.rota = rota();
  if (rolagem) $('.abas') && ($('.abas').scrollLeft = rolagem);
  // A aba aberta fica sempre inteira à vista, mesmo quando as abas não cabem na tela.
  const abas = $('.abas'), aba = abas?.querySelector('[aria-pressed="true"]');
  if (aba) { const r = aba.getBoundingClientRect(), q = abas.getBoundingClientRect(); if (r.right > q.right - 32 || r.left < q.left + 32) abas.scrollLeft += r.left - q.left - (q.width - r.width) / 2; }
  // Botões de listas ou pessoas diferentes repetem a ação e o id: só vale o que for igual em tudo.
  if (foco?.acao) [...tela.querySelectorAll('[data-acao]')].find((e) => ['acao', 'id', 'faz', 'campo'].every((k) => e.dataset[k] === foco[k]))?.focus({ preventScroll: true });
}
// Novidades de outro aparelho não podem apagar o que a pessoa está digitando ou arrastando: a tela espera ela terminar.
const ocupada = () => ui.escolhendo || (ui.emUso && document.activeElement === ui.emUso) || !!tela.querySelector('.arrastando') || (tela.contains(document.activeElement) && document.activeElement.matches('textarea, input:not([type="checkbox"])')) || [...tela.querySelectorAll('form [name]')].some((e) => e.value);
export function redesenhar() { if (ocupada()) { ui.adiado = true; Banco.observar(); } else desenhar(); }
// A espera deixa terminar o toque que tirou o foco: redesenhar antes disso faria o botão tocado sumir.
const liberar = () => setTimeout(() => { if (ui.adiado) redesenhar(); }, 250);
tela.addEventListener('focusout', liberar);
// Um select com a lista aberta também espera; só estar com o foco, depois da escolha, não segura as novidades.
['pointerdown', 'keydown'].forEach((ev) => tela.addEventListener(ev, (e) => { ui.emUso = e.key !== 'Tab' && e.target.matches('select') ? e.target : null; }));
// Enquanto a janela de escolher arquivo está aberta, trocar a tela faria a escolha se perder.
tela.addEventListener('click', (e) => { if (e.target.type === 'file') ui.escolhendo = true; });
['change', 'cancel'].forEach((ev) => tela.addEventListener(ev, (e) => { if (e.target.type === 'file') { ui.escolhendo = false; liberar(); } }));
