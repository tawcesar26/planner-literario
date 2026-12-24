// O que acontece ao tocar, digitar e enviar. Cada data-acao da página é uma função de ACOES.
import { aplicarCores, avisoCores, CORES_MESES } from './aparencia.js';
import { MODELOS } from './blocos.js';
import { dizer, emAto, vidaPropria } from './pompom.js';
import { ehPompom, falaAtual, outraFala } from './falas.js';
import { passadosEmBranco } from './calculos.js';
import { Conta } from './conta.js';
import { estado, guardarVisao, semFiltros, ui } from './dados/estado.js';
import { Banco } from './dados/banco.js';
import { abrir, achar, comecar, escolha, escolher, fechar, fim, lerImagem, terminar, usarAchado } from './formulario.js';
import { cabecalho, desenhar, rota } from './navegacao.js';
import { abrirLivro, anotar, apagarLeitura, buscarTotal, favoritar, guardarAnotacao, medir, mudarMeta, mudarProgresso, passo, reler, voltar, voltarLeitura } from './telas/livro.js';
import { buscar } from './telas/estante.js';
import { Admin } from './telas/admin.js';
import { Importar } from './telas/importar.js';
import { $, avisar, janela, tela } from './util.js';

function mover(id, passo) {
  const h = estado.config.home, i = h.findIndex(([b]) => b === id);
  [h[i], h[i + passo]] = [h[i + passo], h[i]]; desenhar();
}
// Troca só o texto. O leitor de tela anuncia a fala pedida, mas não as que o Conde Pompom troca sozinho.
function falar(pedida) {
  const balao = tela.querySelector('.companhia p'); if (!balao) return;
  // Uma fala mais curta não encolhe o quadro: o resto da página fica parado.
  const quadro = balao.closest('.companhia'); quadro.style.minHeight = `${quadro.offsetHeight}px`;
  outraFala(); balao.setAttribute('aria-live', pedida ? 'polite' : 'off'); balao.textContent = falaAtual();
  balao.classList.remove('falou'); void balao.offsetWidth; balao.classList.add('falou');
  if (ehPompom()) dizer(balao.textContent, pedida);
  proxima = Date.now() + INTERVALO;
}
const INTERVALO = 15000, calmo = matchMedia('(prefers-reduced-motion: reduce)');
let proxima = Date.now() + INTERVALO;
// Espera quem está com o cursor ou o foco nele, com outra aba aberta, ou arrumando a página.
setInterval(() => {
  if (!ehPompom()) return;
  const hora = Date.now() > proxima && !estado.config.fala && !ui.editarHome && !document.hidden && !calmo.matches && !document.querySelector('dialog[open]') && !tela.querySelector('.companhia:is(:hover, :focus-within)');
  if (!hora) vidaPropria(); else if (!emAto()) falar(false);
}, 1000);
const ACOES = {
  achar, usarAchado: (d) => usarAchado(ui.achados[d.id]),
  novo: (d) => abrir(null, d.id), editar: (d) => abrir(d.id), livro: (d) => abrirLivro(d.id), voltar, andar: (d) => passo(Number(d.id)), medir: (d) => medir(d.id), buscarTotal: (_, b) => buscarTotal(b), favoritar: (d) => favoritar(d.id), reler: (d) => reler(d.id), voltarLeitura: (d) => voltarLeitura(Number(d.id)), apagarLeitura: (d) => apagarLeitura(Number(d.id)), fechar: () => { fechar(); fim.close(); escolha.close(); }, terminei: (d) => terminar(d.id), comecar: (d) => { comecar(d.id); tela.focus({ preventScroll: true }); },
  escolherPlano: (d) => escolher(Number(d.id)),
  verLendo: () => { ui.busca = ''; ui.filtros = semFiltros(); ui.aba = 'lendo'; location.hash = '#/estante'; },
  verQuero: () => { ui.busca = ''; ui.filtros = semFiltros(); ui.aba = 'quero'; location.hash = '#/estante'; },
  excluir: () => { if (confirm('Excluir este livro?')) { estado.livros = estado.livros.filter((l) => l.id !== ui.editando); Banco.excluirLivro(ui.editando); janela.close(); if (rota() === 'livro') voltar(); else desenhar(); avisar('Livro excluído. Dá para recuperar em Conta.'); } },
  mes: (d) => { ui.mes = Number(d.id); desenhar(); tela.querySelector('summary')?.focus(); },
  limparBusca: () => { ui.busca = ''; desenhar(); $('#busca').focus(); },
  aba: (d) => { ui.aba = d.id; ui.filtros = semFiltros(); desenhar(); },
  filtros: () => { ui.filtrosAbertos = !ui.filtrosAbertos; desenhar(); },
  favoritos: () => { ui.filtros.favorito = !ui.filtros.favorito; desenhar(); },
  limparFiltros: () => { ui.filtros = semFiltros(); desenhar(); tela.focus({ preventScroll: true }); },
  passo: (d) => {
    if (ui.mes < 0) ui.ano += Number(d.id);
    else { const n = ui.ano * 12 + ui.mes + Number(d.id); ui.ano = Math.floor(n / 12); ui.mes = n % 12; }
    desenhar();
  },
  anoMenu: (d) => { ui.ano += Number(d.id); ui.periodo = true; desenhar(); },
  secao: (d) => { ui.secao = d.id; desenhar(); scrollTo(0, 0); },
  modo: (d) => { ui.modo = d.id; guardarVisao(); desenhar(); },
  tamanho: (d) => { ui.tamanho = d.id; guardarVisao(); desenhar(); },
  coresMeses: (d) => { estado.config.coresMeses = [...CORES_MESES[d.id][1]]; desenhar(); },
  tema: (d) => { estado.config.tema = d.id; estado.config.cores = {}; desenhar(); },
  limparCores: () => { estado.config.cores = {}; desenhar(); tela.querySelector('[data-cor]').focus({ preventScroll: true }); },
  fonte: (d) => { estado.config.fonte = d.id; desenhar(); },
  cantos: (d) => { estado.config.cantos = d.id; desenhar(); },
  mascote: (d) => { estado.config.mascote = estado.config.mascotes[d.id][1]; desenhar(); },
  conversar: () => falar(true),
  outra: () => { ui.pulo++; desenhar(); },
  removerCitacao: (d) => { estado.citacoes.splice(Number(d.id), 1); desenhar(); },
  editarHome: () => { ui.editarHome = !ui.editarHome; desenhar(); scrollTo(0, 0); tela.querySelector('[data-acao="editarHome"]').focus({ preventScroll: true }); },
  irConta: () => { location.hash = '#/conta'; },
  adm: (d) => Admin.acao(d), importar: (d) => Importar.acao(d), conta: (d) => Conta.acao(d),
  salvarTudo: () => Banco.salvar(), descartarTudo: () => Banco.descartar(),
  tentar: () => location.reload(),
  semMetaPassados: () => { estado.config.semMeta.push(...passadosEmBranco()); desenhar(); },
  irMetas: () => { location.hash = '#/metas'; },
  irCores: () => { ui.secao = 'aparencia'; location.hash = '#/personalizar'; },
  irEditar: () => { ui.editarHome = true; location.hash = '#/painel'; },
  modelo: (d) => { estado.config.home = structuredClone(MODELOS[d.id][2]); desenhar(); },
  mostrar: (d) => { estado.config.home.push([d.id, 'meia']); desenhar(); },
  ocultar: (d) => { estado.config.home = estado.config.home.filter(([b]) => b !== d.id); desenhar(); },
  largura: (d) => { const b = estado.config.home.find(([x]) => x === d.id); b[1] = b[1] === 'meia' ? 'inteira' : 'meia'; desenhar(); },
  subir: (d) => mover(d.id, -1), descer: (d) => mover(d.id, 1),
  remover: (d) => {
    estado.config[d.campo].splice(Number(d.id), 1); desenhar();
    // Sem o próximo da mesma lista, o foco vai para o último dela.
    if (!tela.contains(document.activeElement)) ([...tela.querySelectorAll(`[data-acao="remover"][data-campo="${d.campo}"]:enabled`)].at(-1) || tela).focus({ preventScroll: true });
  },
};
const fecharPeriodo = () => { const d = tela.querySelector('.periodo details[open]'); if (d) d.open = false; return d; };
const fecharConta = () => { const d = $('#menu-conta[open]'); if (d) d.open = false; return d; };
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') (fecharPeriodo() || fecharConta())?.querySelector('summary').focus(); });
document.addEventListener('click', (e) => { if (!e.target.closest('.periodo details')) fecharPeriodo(); if (!e.target.closest('#menu-conta') || e.target.closest('#menu-conta a')) fecharConta(); const b = e.target.closest('[data-acao]'); if (b) ACOES[b.dataset.acao](b.dataset, b); });
tela.addEventListener('input', (e) => {
  if (e.target.id === 'busca') return buscar(e.target.value);
  if (e.target.id === 'anotacoes') return anotar(e.target);
  // Mostra a cor no site inteiro enquanto ela é escolhida.
  const k = e.target.dataset.cor;
  if (k) { estado.config.cores = { ...estado.config.cores, [k]: e.target.value }; aplicarCores(estado.config.cores); $('#aviso-cores').textContent = avisoCores(); }
});
tela.addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.target.id === 'form-importar') return Importar.enviar(e.target);
  if (e.target.matches('.nova-citacao')) {
    const texto = e.target.texto.value.trim();
    if (texto) { estado.citacoes.push({ texto, fonte: e.target.fonte.value.trim() }); desenhar(); }
    return;
  }
  const campo = e.target.dataset.campo, v = e.target.valor.value.trim();
  if (v && !estado.config[campo].some((x) => x.toLowerCase() === v.toLowerCase())) { estado.config[campo].push(v); desenhar(); tela.querySelector(`form[data-campo="${campo}"] input`).focus(); }
});
tela.addEventListener('change', (e) => {
  if (e.target.id === 'anotacoes') return guardarAnotacao();
  if (e.target.id === 'meta-livro') return mudarMeta(e.target);
  if (e.target.dataset.progresso) return mudarProgresso(e.target);
  if (e.target.id === 'arquivo-copia') return Importar.abrirArquivo(e.target.files[0]);
  if (e.target.id === 'novo-mascote') return lerImagem(e.target.files[0], 400, true, (d) => { estado.config.mascotes = [...estado.config.mascotes.filter((m) => m[0] !== 'Meu mascote'), ['Meu mascote', d]]; estado.config.mascote = d; desenhar(); });
  if ('plano' in e.target.dataset) { ui.anoPlano = Number(e.target.value); desenhar(); tela.querySelector('[data-plano]').focus({ preventScroll: true }); return; }
  if ('ano' in e.target.dataset) {
    const a = Number(e.target.value); ui.todos = !a; if (a) ui.ano = a;
    desenhar(); tela.querySelector('[data-ano]').focus(); return;
  }
  const f = e.target.dataset.filtro;
  if (f) { if (f === 'ordem') ui.ordem = e.target.value; else ui.filtros[f] = e.target.value; desenhar(); tela.querySelector(`[data-filtro="${f}"]`).focus({ preventScroll: true }); return; }
  if (e.target.dataset.mes) { estado.config.coresMeses[e.target.dataset.mes] = e.target.value; return desenhar(); }
  if (e.target.dataset.cor) { const k = e.target.dataset.cor; desenhar(); tela.querySelector(`[data-cor="${k}"]`).focus({ preventScroll: true }); return; }
  const anoSem = e.target.dataset.semmeta;
  if (anoSem) {
    const c = estado.config; c.semMeta = c.semMeta.filter((a) => a !== Number(anoSem));
    if (e.target.checked) { c.semMeta.push(Number(anoSem)); delete c.metas[anoSem]; }
    desenhar(); tela.querySelector(`[data-semmeta="${anoSem}"]`).focus({ preventScroll: true }); return;
  }
  const anoMeta = e.target.dataset.meta;
  if (anoMeta) {
    if (!e.target.value) delete estado.config.metas[anoMeta];
    else if (e.target.checkValidity()) estado.config.metas[anoMeta] = Math.round(Number(e.target.value));
    return desenhar();
  }
  const k = e.target.dataset.config; if (!k) return;
  if (k === 'nome') estado.config.nome = e.target.value.trim() || 'Planner Literário';
  else if (k === 'fala') estado.config.fala = e.target.value.trim();
  e.target.value = estado.config[k]; cabecalho();
});
