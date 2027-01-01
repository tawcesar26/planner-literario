// O que acontece ao tocar, digitar e enviar. Cada data-acao da página é uma função de ACOES.
import { aplicarCores, avisoCores, basearMeses, pintarMes, usarMeses } from './aparencia.js';
import { dizer, emAto, encenando, faltaEncenar, vidaPropria } from './pompom.js';
import { ehPompom, falaAtual, outraFala } from './falas.js';
import { passadosEmBranco } from './calculos.js';
import { fecharConta } from './barra.js';
import { Conta } from './conta.js';
import { nomeDoCacto } from './dados/conferencia.js';
import { estado, guardarVisao, semFiltros, ui } from './dados/estado.js';
import { Banco } from './dados/banco.js';
import { abrir, achar, atualizar, comecar, escolha, escolher, fechar, fim, lerImagem, maisAchados, progresso, somarPagina, terminar, usarAchado } from './formulario.js';
import { cabecalho, desenhar, rota } from './navegacao.js';
import { desfazerAjuste, editarHome, mostrarBloco, moverBloco, mudarLargura, ocultarBloco, usarModelo } from './pagina.js';
import { abrirLivro, anotar, apagarLeitura, buscarTotal, favoritar, guardarAnotacao, medir, mudarMeta, mudarProgresso, passo, reler, voltar, voltarLeitura } from './telas/livro.js';
import { buscar } from './telas/estante.js';
import { Admin } from './telas/admin.js';
import { editarPerfil, janela as janelaPerfil } from './perfil.js';
import { editarLista, escolherLivros, excluirLista, janela as janelaLista, moverNaLista, novaLista, ordenarLista, porEmListas } from './telas/listas.js';
import { abrirConquista, abrirFases, janela as janelaConquista, verFase } from './telas/conquistas.js';
import { acao as acaoLeitura, lerAgora, puxarConversa, somarNoFim } from './telas/leitura.js';
import { mostrarMetas } from './telas/metas.js';
import { Importar } from './telas/importar.js';
import { $, avisar, focar, janela, tela } from './util.js';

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
const INTERVALO = 15000, DESCANSO = 5000, calmo = matchMedia('(prefers-reduced-motion: reduce)');
let proxima = Date.now() + INTERVALO;
// Espera quem está com o cursor no balão, chegou nele pelo teclado, está com outra aba aberta ou arrumando a página.
// O clique deixa o foco e o cursor no desenho, e o toque também: isso não pode segurar a fala, senão ela para de trocar.
const comCursor = matchMedia('(hover: hover)'), lendoBalao = () => tela.querySelector(`.companhia :focus-visible${comCursor.matches ? ', .companhia p:hover' : ''}`);
setInterval(() => {
  if (!ehPompom() || tela.querySelector('.castelo')) return;
  const fala = tela.querySelector('.companhia p')?.textContent;
  if (fala && faltaEncenar(fala)) { proxima = Date.now() + INTERVALO; return dizer(fala); }
  // O tempo da próxima fala conta do fim da cena, para as mais longas não serem atropeladas.
  if (encenando()) proxima = Math.max(proxima, Date.now() + DESCANSO);
  const hora = Date.now() > proxima && !estado.config.fala && !ui.editarHome && !document.hidden && !calmo.matches && !document.querySelector('dialog[open]') && !lendoBalao();
  // Com uma fala fixa, escolhida pela pessoa, ele pode fazer de tudo.
  if (!hora) vidaPropria(!!estado.config.fala); else if (!emAto()) falar(false);
}, 1000);
const ACOES = {
  editarPerfil,
  achar, maisAchados, usarAchado: (d) => usarAchado(ui.achados[d.id]),
  novo: (d) => abrir(null, d.id), editar: (d) => abrir(d.id), livro: (d) => abrirLivro(d.id), voltar, andar: (d) => passo(Number(d.id)), medir: (d) => medir(d.id), buscarTotal: (_, b) => buscarTotal(b), favoritar: (d) => favoritar(d.id), reler: (d) => reler(d.id), voltarLeitura: (d) => voltarLeitura(Number(d.id)), apagarLeitura: (d) => apagarLeitura(Number(d.id)), fechar: () => { ['#qual-livro', '#fim-leitura'].forEach((d) => $(d).close()); fechar(); fim.close(); escolha.close(); progresso.close(); janelaPerfil.close(); janelaLista.close(); janelaConquista.close(); }, atualizar: (d) => atualizar(d.id), somarPagina: (d) => somarPagina(Number(d.id)), terminei: (d) => terminar(d.id), comecar: (d) => { comecar(d.id); tela.focus({ preventScroll: true }); },
  escolherPlano: (d) => escolher(Number(d.id)),
  novaLista, ordenarLista, editarLista: (d) => editarLista(d.id), livrosDaLista: (d) => escolherLivros(d.id), porEmListas: (d) => porEmListas(d.id), excluirLista: (d) => excluirLista(d.id), moverNaLista: (d) => moverNaLista(d.id, Number(d.faz)),
  conquista: (d) => abrirConquista(d.id), fasesDoCacto: abrirFases, verFase: (d) => verFase(Number(d.id)),
  verLendo: () => { ui.busca = ''; ui.filtros = semFiltros(); ui.aba = 'lendo'; location.hash = '#/estante'; },
  verQuero: () => { ui.busca = ''; ui.filtros = semFiltros(); ui.aba = 'quero'; location.hash = '#/estante'; },
  excluir: () => {
    const id = ui.editando, { titulo } = estado.livros.find((l) => l.id === id) || {};
    estado.livros = estado.livros.filter((l) => l.id !== id); Banco.excluirLivro(id); janela.close(); if (rota() === 'livro') voltar(); else desenhar();
    avisar(`${titulo || 'Livro'} foi excluído. Também dá para recuperar em Conta.`, ['Desfazer', () => { Banco.restaurarLivro(id); avisar('Livro de volta à estante.'); }]);
  },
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
  coresMeses: (d) => { usarMeses(d.id); desenhar(); },
  baseMeses: (d) => { basearMeses(d.id); desenhar(); },
  tema: (d) => { estado.config.tema = d.id; estado.config.cores = {}; desenhar(); },
  limparCores: () => { estado.config.cores = {}; desenhar(); focar(tela.querySelector('[data-cor]')); },
  fonte: (d) => { estado.config.fonte = d.id; desenhar(); },
  cantos: (d) => { estado.config.cantos = d.id; desenhar(); },
  mascote: (d) => { estado.config.mascote = estado.config.mascotes[d.id][1]; desenhar(); },
  conversar: () => falar(true), puxarConversa, leitura: acaoLeitura, lerAgora: (d) => lerAgora(d.id), somarNoFim: (d) => somarNoFim(Number(d.id)),
  outra: () => { ui.pulo++; desenhar(); },
  removerCitacao: (d) => { estado.citacoes.splice(Number(d.id), 1); desenhar(); },
  editarHome, desfazerAjuste,
  irConta: () => { location.hash = '#/conta'; },
  adm: (d) => Admin.acao(d), importar: (d) => Importar.acao(d), conta: (d) => Conta.acao(d),
  tentar: () => location.reload(),
  semMetaPassados: () => { estado.config.semMeta.push(...passadosEmBranco()); desenhar(); },
  irMetas: () => { location.hash = '#/metas'; },
  irCores: () => { ui.secao = 'aparencia'; location.hash = '#/personalizar'; },
  irEditar: () => { ui.editarHome = true; Banco.esquecerMudancas(); location.hash = '#/painel'; },
  modelo: (d) => usarModelo(d.id), mostrar: (d) => mostrarBloco(d.id), ocultar: (d) => ocultarBloco(d.id), largura: (d) => mudarLargura(d.id),
  subir: (d) => moverBloco(d.id, -1), descer: (d) => moverBloco(d.id, 1),
  remover: (d) => {
    estado.config[d.campo].splice(Number(d.id), 1); desenhar();
    // Sem o próximo da mesma lista, o foco vai para o último dela.
    if (!tela.contains(document.activeElement)) ([...tela.querySelectorAll(`[data-acao="remover"][data-campo="${d.campo}"]:enabled`)].at(-1) || tela).focus({ preventScroll: true });
  },
};
const fecharPeriodo = () => { const d = tela.querySelector('.periodo details[open]'); if (d) d.open = false; return d; };
addEventListener('hashchange', fecharConta);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) (fecharPeriodo() || fecharConta())?.querySelector('summary').focus(); });
document.addEventListener('click', (e) => { if (!e.target.closest('.periodo details')) fecharPeriodo(); if (!e.target.closest('#menu-conta > *, #certeza') || e.target.closest('#menu-conta :is(a, .puxador)')) fecharConta(); const b = e.target.closest('[data-acao]'); if (b) ACOES[b.dataset.acao](b.dataset, b); });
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
  if ('plano' in e.target.dataset) { ui.anoPlano = Number(e.target.value); desenhar(); return focar(tela.querySelector('[data-plano]')); }
  if ('ano' in e.target.dataset) {
    const a = Number(e.target.value); ui.todos = !a; if (a) ui.ano = a;
    desenhar(); return focar(tela.querySelector('[data-ano]'));
  }
  const f = e.target.dataset.filtro;
  if (f) { if (f === 'ordem') ui.ordem = e.target.value; else ui.filtros[f] = e.target.value; desenhar(); return focar(tela.querySelector(`[data-filtro="${f}"]`)); }
  if (e.target.dataset.mes) { pintarMes(e.target.dataset.mes, e.target.value); return desenhar(); }
  if (e.target.dataset.cor) { const k = e.target.dataset.cor; desenhar(); return focar(tela.querySelector(`[data-cor="${k}"]`)); }
  const anoSem = e.target.dataset.semmeta;
  if (anoSem) {
    const c = estado.config; c.semMeta = c.semMeta.filter((a) => a !== Number(anoSem));
    if (e.target.checked) { c.semMeta.push(Number(anoSem)); delete c.metas[anoSem]; }
    desenhar(); tela.querySelector(`[data-semmeta="${anoSem}"]`).focus({ preventScroll: true }); return;
  }
  const anoMeta = e.target.dataset.meta;
  if (anoMeta) {
    if (!e.target.value && !e.target.validity.badInput) delete estado.config.metas[anoMeta];
    else if (e.target.checkValidity()) estado.config.metas[anoMeta] = Math.round(Number(e.target.value));
    else avisar('Use um número de 1 a 999.');
    return mostrarMetas();
  }
  const k = e.target.dataset.config; if (!k) return;
  if (k === 'nome') estado.config.nome = e.target.value.trim() || 'Planner Literário';
  else if (k === 'fala') estado.config.fala = e.target.value.trim();
  else if (k === 'cacto') estado.config.cacto = nomeDoCacto(e.target.value);
  e.target.value = estado.config[k]; cabecalho();
});
