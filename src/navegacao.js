// Qual tela aparece e como ela é desenhada.
import { aplicarCores } from './aparencia.js';
import { Conta } from './conta.js';
import { estado, ui } from './dados/estado.js';
import { Planilha } from './dados/planilha.js';
import { Admin } from './telas/admin.js';
import { estante } from './telas/estante.js';
import { estatisticas } from './telas/estatisticas.js';
import { painel } from './telas/painel.js';
import { personalizar } from './telas/personalizar.js';
import { $, tela } from './util.js';

const ROTAS = { painel: [painel, 'Início'], estante: [estante, 'Estante'], estatisticas: [estatisticas, 'Estatísticas'], personalizar: [personalizar, 'Personalizar'], admin: [() => Admin.tela(), 'Administração'], entrar: [() => Conta.entrada(), 'Entrar'] };
// Sem conta, só existe a entrada. O administrador só tem a administração, e quem não é administrador não chega nela.
// O script confere isso de novo a cada pedido.
export const rota = () => {
  if (!Planilha.conta()) return 'entrar';
  const r = location.hash.replace('#/', '').split('/')[0], admin = Planilha.conta().papel === 'admin';
  if (admin) return r === 'entrar' ? r : 'admin';
  return Object.hasOwn(ROTAS, r) && r !== 'admin' ? r : 'painel';
};
export function cabecalho() {
  const c = estado.config;
  document.documentElement.dataset.tema = c.tema; aplicarCores(c.cores);
  document.documentElement.dataset.fonte = c.fonte; document.documentElement.dataset.cantos = c.cantos;
  document.body.dataset.rota = rota();
  Planilha.observar();
  if (Planilha.conta() && !ui.abrindo && !ui.carregando && $('#barra-salvar').hidden) localStorage.setItem('bookie-aparencia', JSON.stringify({ tema: c.tema, fonte: c.fonte, estilo: document.documentElement.style.cssText }));
  document.title = `${ROTAS[rota()][1]} · Bookie`;
}
export function desenhar() {
  const foco = tela.contains(document.activeElement) ? document.activeElement.dataset : null;
  const rolagem = $('.abas')?.scrollLeft;
  cabecalho();
  // Enquanto os dados da planilha não chegam, só a abertura aparece: nada de mostrar dados antigos e trocar depois.
  const semDados = ui.carregando && !['personalizar', 'entrar'].includes(rota()), falhou = $('#situacao').dataset.estado === 'erro';
  const espera = ui.abrindo || (semDados && !falhou);
  $('#abertura').classList.toggle('fora', !espera); $('.topo').inert = espera;
  tela.innerHTML = espera ? '' : semDados ? '<div class="nada" role="alert"><h2>Não consegui buscar suas leituras</h2><div class="linha"><button class="botao" type="button" data-acao="tentar">Tentar de novo</button><button class="botao claro" type="button" data-acao="irPlanilha">Ver conexão</button></div></div>' : ROTAS[rota()][0]();
  document.querySelectorAll('.menu a').forEach((a) => (a.hash === `#/${rota()}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  if (rolagem) $('.abas') && ($('.abas').scrollLeft = rolagem);
  // A aba aberta fica sempre inteira à vista, mesmo quando as abas não cabem na tela.
  const abas = $('.abas'), aba = abas?.querySelector('[aria-pressed="true"]');
  if (aba) { const r = aba.getBoundingClientRect(), q = abas.getBoundingClientRect(); if (r.right > q.right - 32 || r.left < q.left + 32) abas.scrollLeft += r.left - q.left - (q.width - r.width) / 2; }
  if (foco?.acao) [...tela.querySelectorAll('[data-acao]')].find((e) => e.dataset.acao === foco.acao && e.dataset.id === foco.id)?.focus({ preventScroll: true });
}
// Abertura: espera a planilha. Sem resposta, mostra a cópia deste aparelho; se demorar, a pessoa pode abrir a cópia.
export function mostrarPagina() { if (!ui.abrindo) return; ui.abrindo = false; $('#demora').hidden = true; desenhar(); }
