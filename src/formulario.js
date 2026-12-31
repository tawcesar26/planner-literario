// Janelas de livro: novo, editar, buscar e terminar.
import { Busca } from './busca.js';
import { anosDaMeta, lendo, porPrazo, quero } from './calculos.js';
import { estado, guardarVisao, semFiltros, ui } from './dados/estado.js';
import { Banco } from './dados/banco.js';
import { desenhar, rota } from './navegacao.js';
import { capa, notaTexto, parteLida } from './pecas.js';
import { andar, mudarLeitura } from './telas/livro.js';
import { $, anoDe, avisar, confirmar, dataComAno, esc, focar, form, guardarLeitura, hojeISO, interrompida, janela, livros, mesDe, retomar } from './util.js';

// Reduz a imagem até caber em um documento do banco (ver firestore.rules). A capa vira JPEG; o mascote mantém a transparência.
export async function reduzir(origem, lado, transparente) {
  const im = new Image(); im.src = origem; await im.decode();
  const [l, a] = [im.naturalWidth || 400, im.naturalHeight || 400], tela = document.createElement('canvas');
  for (let escala = Math.min(1, lado / Math.max(l, a)); ; escala *= 0.8) {
    tela.width = Math.max(1, Math.round(l * escala)); tela.height = Math.max(1, Math.round(a * escala));
    const t = tela.getContext('2d');
    if (!transparente) { t.fillStyle = '#fff'; t.fillRect(0, 0, tela.width, tela.height); }
    t.drawImage(im, 0, 0, tela.width, tela.height);
    const url = tela.toDataURL(transparente ? 'image/webp' : 'image/jpeg', transparente ? 0.82 : 0.75);
    if (url.length < 40000) return url;
  }
}
export const lerImagem = (arq, lado, transparente, pronto) => {
  if (!arq?.type.startsWith('image/')) return;
  const r = new FileReader();
  r.onload = () => reduzir(r.result, lado, transparente).then(pronto, () => avisar('Não consegui abrir essa imagem.'));
  r.readAsDataURL(arq);
};
// O navegador deixa digitar anos como 20244 ou 0202, e o banco recusa.
const dataCerta = (d) => /^[12]\d{3}-\d{2}-\d{2}$/.test(d), ANO_ERRADO = 'Confira o ano: ele precisa ter 4 dígitos.';
const previa = () => { $('#previa').innerHTML = capa({ capa: ui.capa, titulo: form.titulo.value, autor: form.autor.value }); };
function opcoesAno(atual) {
  // Voltar um lido para Quero ler começa um plano novo; a meta antiga fica com a leitura antiga.
  const antes = estado.livros.find((x) => x.id === ui.editando), quer = form.situacao.value === 'quero';
  if (antes?.termino) atual = form.situacao.value === 'lido' ? atual || antes.quando || '' : Number(atual) < new Date().getFullYear() ? '' : atual;
  $('#rotulo-quando').textContent = quer ? 'Quando quer ler' : 'Livro da meta de';
  form.quando.innerHTML = anosDaMeta(quer, atual, anoDe(form.termino.value));
}
const detalhes = $('#mais-detalhes');
// Quem abre os detalhes num livro novo os encontra abertos no próximo.
detalhes.querySelector('summary').addEventListener('click', () => { if (!ui.editando) { ui.detalhes = !detalhes.open; guardarVisao(); } });
// A mudança encerra a leitura registrada? Então ela vai para o histórico.
const volta = (l, situacao) => !!l?.inicio && (l.termino ? situacao !== 'lido' : situacao === 'quero');
const situar = () => { const s = form.situacao.value, lido = s === 'lido'; $('#campo-termino').hidden = !lido; $('#campo-nota').hidden = !lido; opcoesAno(form.quando.value); const l = estado.livros.find((x) => x.id === ui.editando), aviso = $('#aviso-historico'); aviso.hidden = !volta(l, s);
  aviso.textContent = l?.termino ? 'As datas e a nota da leitura registrada ficam guardadas no histórico do livro.' : 'Isto tira o livro de Lendo. Para só colocar na meta, deixe em Estou lendo e escolha o ano em Livro da meta de.';
  // Em Quero ler, o ano é a escolha principal; nos outros, é um detalhe.
  const quer = s === 'quero', ano = $('#campo-quando'); ano.classList.toggle('largo', quer); if (quer) detalhes.before(ano); else detalhes.querySelector('.campos').append(ano);
  $('#resumo-detalhes').textContent = `Gênero, formato${quer ? ' e páginas' : ', páginas e meta'}`;
  form.inicio.parentElement.hidden = s === 'quero'; form.inicio.parentElement.classList.toggle('largo', !lido); };
// Cada estrela tem duas metades clicáveis, para notas como 4,5.
const campoNota = (atual) => Array.from({ length: 11 }, (_, i) => i / 2).map((n) => {
  const r = n ? `${notaTexto(n)} ${n > 1 ? 'estrelas' : 'estrela'}` : 'Sem nota';
  return `<label class="${!n ? 'sem-nota' : n % 1 ? 'esq' : 'dir'}" title="${r}"><input type="radio" name="nota" value="${n}" aria-label="${r}" ${n === atual ? 'checked' : ''}><span aria-hidden="true">${n ? '★' : r}</span></label>`;
}).join('');
export function comecar(id) {
  const l = estado.livros.find((x) => x.id === id);
  mudarLeitura(l, () => { if (!retomar(l)) l.inicio = hojeISO(); }, interrompida(l) ? `${l.titulo} voltou para Lendo, de onde você parou.` : `${l.titulo} foi para Lendo. Boa leitura!`);
}
export const fim = $('#terminar'), formFim = $('#form-terminar');
export function terminar(id) {
  const l = estado.livros.find((x) => x.id === id);
  ui.terminando = id; $('#terminar-livro').textContent = l.titulo; $('#erro-terminar').textContent = '';
  $('#notas-terminar').innerHTML = campoNota(0); formFim.termino.value = hojeISO();
  fim.showModal();
}
formFim.addEventListener('submit', (e) => {
  e.preventDefault();
  const l = estado.livros.find((x) => x.id === ui.terminando), d = formFim.termino.value;
  if (!l) { fim.close(); return avisar('Este livro foi excluído em outro aparelho.'); }
  if (!dataCerta(d) || d < l.inicio) { $('#erro-terminar').textContent = !d ? 'Informe a data de término.' : !dataCerta(d) ? ANO_ERRADO : `O término não pode ser antes do início (${dataComAno(l.inicio)}).`; formFim.termino.focus(); return; }
  fim.close(); mudarLeitura(l, () => { l.termino = d; l.nota = Number(formFim.nota.value); }, `${l.titulo} foi para os lidos.`);
});
// Contar até onde leu sem sair da tela em que está.
export const progresso = $('#atualizar');
const formProgresso = $('#form-atualizar');
export function atualizar(id) {
  const l = estado.livros.find((x) => x.id === id), pct = ui.porcento && !!l.paginas; progresso.dataset.id = id;
  $('#atualizar-livro').textContent = l.titulo; $('#erro-atualizar').textContent = '';
  const passo = (n) => `<button class="botao claro" type="button" data-acao="somarPagina" data-id="${n}" aria-label="${n < 0 ? 'Voltar' : 'Avançar'} ${Math.abs(n)}${pct ? '%' : ' páginas'}">${n < 0 ? '−' : '+'}${Math.abs(n)}</button>`;
  $('#atualizar-onde').innerHTML = pct ? `<label for="onde-parou">Já li</label><input type="number" id="onde-parou" name="valor" inputmode="numeric" min="0" max="100" value="${parteLida(l)}"><span>%</span>`
    : `<label for="onde-parou">Página</label><input type="number" id="onde-parou" name="valor" inputmode="numeric" min="0" max="20000" value="${l.pagina || 0}"><span>de</span><input type="number" name="total" inputmode="numeric" min="1" max="20000" aria-label="Total de páginas" placeholder="total" value="${l.paginas || ''}">`;
  $('#atualizar-onde').innerHTML += `<span class="passos-pagina">${passo(pct ? -5 : -10)}${passo(pct ? 5 : 10)}</span>`;
  formProgresso.dataset.pct = pct ? 1 : ''; progresso.showModal(); if (!matchMedia('(pointer:coarse)').matches) formProgresso.valor.select();
}
export const somarPagina = (n) => { const c = formProgresso.valor; c.value = Math.max(0, Math.min((Number(c.value) || 0) + n, Number(formProgresso.dataset.pct ? 100 : formProgresso.total.value) || 20000)); };
formProgresso.addEventListener('submit', (e) => {
  e.preventDefault();
  const l = estado.livros.find((x) => x.id === progresso.dataset.id), { valor, total } = formProgresso, pct = formProgresso.dataset.pct;
  if (!l) { progresso.close(); return avisar('Este livro foi excluído em outro aparelho.'); }
  if (!formProgresso.checkValidity() || valor.value === '') { $('#erro-atualizar').textContent = pct ? 'Use um número de 0 a 100.' : 'Confira o número de páginas.'; return; }
  progresso.close(); avisar('Página salva.');
  andar(l.id, pct ? { pagina: Math.round((Number(valor.value) * l.paginas) / 100) } : { pagina: Math.round(Number(valor.value)), paginas: Math.round(Number(total.value)) || 0 });
});
// Escolher de uma vez os livros da meta de um ano, entre os que ainda não terminaram e os lidos naquele ano.
export const escolha = $('#escolher');
const doAno = (l, ano) => l.quando === String(ano);
export function escolher(ano) {
  const ls = [...lendo(), ...quero().sort(porPrazo), ...estado.livros.filter((l) => l.termino && (anoDe(l.termino) === ano || doAno(l, ano))).sort((a, b) => b.termino.localeCompare(a.termino))];
  if (!ls.length) return abrir(null, 'quero', ano);
  escolha.dataset.ano = ano; $('#escolher-titulo').textContent = `Livros da meta de ${ano}`;
  $('#escolhas').innerHTML = ls.map((l) => `<label><input type="checkbox" value="${esc(l.id)}" ${doAno(l, ano) ? 'checked' : ''}>${capa(l)}<span><strong>${esc(l.titulo)}</strong><small>${esc([l.autor, l.termino ? 'Lido' : l.inicio ? 'Lendo' : '', l.quando && !doAno(l, ano) ? `Para ${l.quando}` : ''].filter(Boolean).join(' · '))}</small></span></label>`).join('');
  escolha.showModal(); escolha.scrollTop = 0;
}
$('#form-escolher').addEventListener('submit', (e) => {
  e.preventDefault();
  const ano = Number(escolha.dataset.ano);
  document.querySelectorAll('#escolhas input').forEach((c) => {
    const l = estado.livros.find((x) => x.id === c.value);
    // Só grava o que mudou: quem está em outro ano só sai dele se for marcado aqui.
    if (l && c.checked !== doAno(l, ano)) { l.quando = c.checked ? String(ano) : ''; Banco.salvarLivro(l); }
  });
  const n = document.querySelectorAll('#escolhas :checked').length;
  const maior = Banco.aumentarMeta(ano);
  escolha.close(); desenhar(); avisar(n ? `Livros na meta de ${ano}: ${n}.${maior ? ` O número da meta agora é ${maior}.` : ''}` : `Nenhum livro escolhido para ${ano}.`);
});
// O que está preenchido agora, sem contar a busca: se mudou desde a abertura, fechar pede confirmação.
let aoAbrir = '';
const preenchido = () => JSON.stringify([[...new FormData(form)].filter(([k]) => !['achar', 'arquivo'].includes(k)), ui.capa]);
const mudou = () => preenchido() !== aoAbrir;
const descartar = async () => { if (await confirmar('Fechar sem salvar?', 'O que você preencheu será perdido.', 'Descartar', 'Continuar editando')) janela.close(); };
export const fechar = () => { if (janela.open) { if (mudou()) descartar(); else janela.close(); } };
janela.addEventListener('cancel', (e) => { if (e.target === janela && mudou()) { e.preventDefault(); descartar(); } });
export function abrir(id, situacao, para) {
  const l = estado.livros.find((x) => x.id === id);
  ui.editando = l ? id : null; ui.capa = l?.capa || '';
  form.reset(); $('#erro').textContent = ''; esperado = null; form.paginas.placeholder = '';
  // Um gênero removido das listas continua disponível nos livros que já o usam.
  const opcoes = (lista, atual) => ['', ...new Set([...lista, ...(atual ? [atual] : [])])].map((o) => `<option value="${esc(o)}">${esc(o) || 'Em branco'}</option>`).join('');
  form.genero.innerHTML = opcoes(estado.config.generos, l?.genero);
  form.formato.innerHTML = opcoes(estado.config.formatos, l?.formato);
  $('#notas').innerHTML = campoNota(l?.nota || 0);
  if (l) ['titulo', 'autor', 'inicio', 'termino', 'genero', 'formato'].forEach((k) => { form[k].value = l[k]; });
  form.paginas.value = l?.paginas || '';
  form.favorito.checked = !!l?.favorito; detalhes.open = !!l || ui.detalhes;
  $('#janela-titulo').textContent = l ? 'Editar livro' : 'Novo livro';
  $('#excluir').hidden = !l;
  // Um livro novo começa na lista que está aberta na estante.
  form.situacao.value = l ? (l.termino ? 'lido' : l.inicio ? 'lendo' : 'quero') : situacao || (rota() === 'estante' && ui.aba === 'quero' ? 'quero' : 'lendo');
  if (!l) form.inicio.value = hojeISO();
  opcoesAno(l?.quando || String(para || ''));
  // Num livro que já existe, a busca troca só a capa: título e autor ficam como a pessoa escreveu.
  $('#achar-rotulo').textContent = l ? 'Buscar capa' : 'Buscar livro'; form.achar.value = l ? `${l.titulo} ${l.autor}`.trim() : '';
  mostrarAchados([]); ui.buscaLivro = 0;
  previa(); situar(); aoAbrir = preenchido(); janela.showModal(); janela.scrollTop = 0; focar(l ? form.titulo : form.achar);
}
const CABEM = 6;
function mostrarAchados(lista, aviso = '', todos = false) {
  ui.achados = lista; $('#achar-aviso').textContent = aviso;
  $('#achados').innerHTML = (todos ? lista : lista.slice(0, CABEM)).map((l, i) => `<button type="button" data-acao="usarAchado" data-id="${i}">${capa({ capa: l.miniatura, titulo: l.titulo })}<span><strong>${esc(l.titulo)}</strong><span class="suave">${esc([l.autor, l.editora, l.ano].filter(Boolean).join(' · '))}</span></span></button>`).join('')
    + (!todos && lista.length > CABEM ? `<button class="ligacao" type="button" data-acao="maisAchados">Ver mais ${lista.length - CABEM}</button>` : '');
}
export function maisAchados() { mostrarAchados(ui.achados, $('#achar-aviso').textContent, true); $(`#achados [data-id="${CABEM}"]`)?.focus({ preventScroll: true }); }
export async function achar() {
  const texto = form.achar.value.trim(), botao = $('[data-acao="achar"]'), vez = ui.buscaLivro = Date.now();
  if (texto.length < 2) { mostrarAchados([], 'Escreva o título, o autor ou o ISBN.'); form.achar.focus(); return; }
  mostrarAchados([], 'Buscando…'); botao.disabled = true;
  let lista = [], aviso;
  try {
    const opcoes = { porCapa: !!ui.editando, chegou: (primeiros) => { if (vez === ui.buscaLivro) { mostrarAchados(primeiros, 'Toque no livro certo. Procurando mais edições…'); botao.disabled = false; } } };
    lista = await Busca.procurar(texto, opcoes);
    const l = ui.editando && estado.livros.find((x) => x.id === ui.editando);
    if (!lista.length && l && texto === `${l.titulo} ${l.autor}`.trim()) lista = await Busca.procurar(l.titulo, opcoes);
    if (ui.editando) lista = lista.filter((x) => x.capa);
    aviso = lista.length ? `${ui.editando ? 'Toque na capa certa.' : 'Toque no livro certo.'} Dados da Apple Books e da Open Library.`
      : ui.editando ? 'Não encontrei a capa. Tente só o título ou escolha uma foto.' : 'Não encontrei este livro. Confira a grafia, acrescente o autor ou preencha à mão.';
  } catch { aviso = 'Não consegui buscar agora. Tente de novo ou preencha à mão.'; }
  if (vez !== ui.buscaLivro) return; // já escolheu, ou começou outra busca
  botao.disabled = false; mostrarAchados(lista, aviso);
}
// Se a pessoa salvar antes de o total chegar, ele vai direto para o livro salvo.
let esperado = null;
async function trazerTotal(achado) {
  const pedido = esperado = { livro: null }, campo = form.paginas;
  campo.placeholder = 'Buscando…';
  const n = await Busca.paginas(achado).catch(() => 0);
  if (esperado === pedido) {
    campo.placeholder = ''; esperado = null;
    if (!pedido.livro && janela.open && !campo.value) { if (n) campo.value = n; dizerPreenchido(achado, n ? `${n} páginas` : ''); }
  }
  const l = n && pedido.livro && estado.livros.find((x) => x.id === pedido.livro);
  if (l && !l.paginas) { l.paginas = n; Banco.salvarLivro(l); desenhar(); }
}
// Diz o que veio e o que falta: gênero e páginas ficam em Mais detalhes, que pode estar fechado.
function dizerPreenchido(l, total) {
  const veio = [l.capa && 'capa', l.veioGenero && `gênero ${l.veioGenero}`, total].filter(Boolean), falta = total === '' ? ' Não encontrei o total de páginas.' : '';
  $('#achar-aviso').textContent = `${ui.editando ? 'Trocado' : 'Preenchido'}${veio.length ? `: ${veio.join(', ')}` : ''}.${!ui.editando && !l.capa ? ' Sem capa: se quiser, escolha uma foto.' : ''}${falta} ${ui.editando ? 'Falta salvar.' : 'Confira antes de salvar.'}`;
}
export function usarAchado(l) {
  ui.buscaLivro = 0; $('[data-acao="achar"]').disabled = false; // a base mais lenta pode responder depois da escolha
  if (!ui.editando) { form.titulo.value = l.titulo; form.autor.value = l.autor; }
  ui.capa = l.capa || (ui.editando ? ui.capa : ''); form.arquivo.value = ''; previa();
  // Gênero e páginas só entram onde está em branco: o que a pessoa escolheu ou escreveu não é trocado.
  const genero = form.genero.value ? '' : Busca.genero(l.generos || [], estado.config.generos); if (genero) form.genero.value = genero;
  l = { ...l, veioGenero: genero }; mostrarAchados([]);
  if (form.paginas.value) dizerPreenchido(l);
  else if (l.paginas) { form.paginas.value = l.paginas; dizerPreenchido(l, `${l.paginas} páginas`); } else { dizerPreenchido(l, 'páginas a caminho…'); trazerTotal(l); }
  focar(form.titulo); janela.scrollTop = 0;
}
form.achar.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (!$('[data-acao="achar"]').disabled) achar(); } });
form.addEventListener('input', (e) => { if (['titulo', 'autor'].includes(e.target.name)) previa(); if (e.target.name === 'situacao') { const parada = interrompida(estado.livros.find((x) => x.id === ui.editando)); if (parada && !form.inicio.value) form.inicio.value = parada.inicio;
    situar(); ['inicio', 'termino'].forEach((k) => { if (!form[k].value) form[k].value = hojeISO(); });
    // Reler é uma leitura nova, com início hoje; voltar para Já li devolve as datas que estavam lá.
    const l = estado.livros.find((x) => x.id === ui.editando); if (l?.termino) form.inicio.value = form.situacao.value === 'lendo' ? hojeISO() : l.inicio; } });
form.arquivo.addEventListener('change', (e) => lerImagem(e.target.files[0], 300, false, (d) => { ui.capa = d; previa(); }));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = Object.fromEntries(['titulo', 'autor', 'inicio', 'termino', 'genero', 'formato'].map((k) => [k, form[k].value.trim()]));
  const lido = form.situacao.value === 'lido', quer = form.situacao.value === 'quero';
  if (!lido) v.termino = '';
  if (quer) v.inicio = '';
  v.quando = form.quando.value;
  v.paginas = Number(form.paginas.value) || 0;
  const falha = !v.titulo ? ['titulo', 'Escreva o nome do livro.'] : !form.paginas.checkValidity() ? ['paginas', 'Confira o número de páginas.'] : quer ? null : !v.inicio ? ['inicio', 'Informe a data de início.'] : !dataCerta(v.inicio) ? ['inicio', ANO_ERRADO]
    : lido && !v.termino ? ['termino', 'Informe a data de término.'] : lido && !dataCerta(v.termino) ? ['termino', ANO_ERRADO] : lido && v.termino < v.inicio ? ['termino', 'O término não pode ser antes do início.'] : null;
  if (falha) { $('#erro').textContent = falha[1]; if (falha[0] === 'paginas') detalhes.open = true; form[falha[0]].focus(); return; }
  const antes = { ...estado.livros.find((x) => x.id === ui.editando) }, guardou = volta(antes, form.situacao.value);
  if (guardou) { guardarLeitura(antes); antes.pagina = 0; }
  // Voltar com a mesma data de início é a mesma leitura, não uma nova.
  if (v.inicio && v.inicio === interrompida(antes)?.inicio) retomar(antes);
  const entrou = v.quando && v.quando !== antes.quando ? Number(v.quando) : 0;
  if (entrou) ui.anoPlano = entrou;
  const l = { ...antes, ...v, nota: v.termino ? Number(form.nota.value) : 0, favorito: form.favorito.checked, capa: ui.capa, id: ui.editando || `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` };
  if (ui.editando) estado.livros = estado.livros.map((x) => (x.id === l.id ? l : x)); else estado.livros.push(l);
  if (esperado && !l.paginas) esperado.livro = l.id;
  Banco.salvarLivro(l);
  const maior = entrou && Banco.aumentarMeta(entrou), metaNova = maior ? ` A meta de ${entrou} agora é de ${maior} livros.` : '';
  const novo = !ui.editando, d = l.termino || l.inicio;
  janela.close();
  // A estante abre onde o livro novo está.
  avisar((novo ? `${l.titulo} está ${quer ? 'em Quero ler' : 'na estante'}.` : guardou ? 'Livro salvo. A leitura de antes está no histórico dele.' : 'Livro salvo.') + metaNova);
  if (novo) { ui.busca = ''; ui.filtros = semFiltros(); ui.aba = lido ? 'lidos' : form.situacao.value; if (d) { if (ui.mes >= 0) ui.mes = mesDe(d); ui.ano = anoDe(d); } if (rota() !== 'estante') { location.hash = '#/estante'; return; } }
  desenhar();
});
