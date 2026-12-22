// Janelas de livro: novo, editar, buscar e terminar.
import { Busca } from './busca.js';
import { lendo, porPrazo, quero } from './calculos.js';
import { estado, semFiltros, ui } from './dados/estado.js';
import { Banco } from './dados/banco.js';
import { desenhar, rota } from './navegacao.js';
import { capa, notaTexto } from './pecas.js';
import { $, anoDe, avisar, dataComAno, esc, form, hojeISO, janela, livros, mesDe } from './util.js';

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
const situar = () => { const s = form.situacao.value, lido = s === 'lido'; $('#campo-termino').hidden = !lido; $('#campo-nota').hidden = !lido; $('#campo-quando').hidden = s !== 'quero'; form.inicio.parentElement.hidden = s === 'quero'; form.inicio.parentElement.classList.toggle('largo', !lido); };
// Cada estrela tem duas metades clicáveis, para notas como 4,5.
const campoNota = (atual) => Array.from({ length: 11 }, (_, i) => i / 2).map((n) => {
  const r = n ? `${notaTexto(n)} ${n > 1 ? 'estrelas' : 'estrela'}` : 'Sem nota';
  return `<label class="${!n ? 'sem-nota' : n % 1 ? 'esq' : 'dir'}" title="${r}"><input type="radio" name="nota" value="${n}" aria-label="${r}" ${n === atual ? 'checked' : ''}><span aria-hidden="true">${n ? '★' : r}</span></label>`;
}).join('');
export function comecar(id) {
  const l = estado.livros.find((x) => x.id === id);
  l.inicio = hojeISO(); Banco.salvarLivro(l); desenhar(); avisar(`${l.titulo} foi para Lendo. Boa leitura!`);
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
  l.termino = d; l.nota = Number(formFim.nota.value); Banco.salvarLivro(l);
  fim.close(); desenhar(); avisar(`${l.titulo} foi para os lidos.`);
});
// Escolher de uma vez, entre os que ainda não terminaram, os livros da meta de um ano.
export const escolha = $('#escolher');
const doAno = (l, ano) => l.quando === String(ano);
export function escolher(ano) {
  const ls = [...lendo(), ...quero().sort(porPrazo)];
  if (!ls.length) return abrir(null, 'quero', ano);
  escolha.dataset.ano = ano; $('#escolher-titulo').textContent = `Livros da meta de ${ano}`;
  $('#escolhas').innerHTML = ls.map((l) => `<label><input type="checkbox" value="${esc(l.id)}" ${doAno(l, ano) ? 'checked' : ''}>${capa(l)}<span><strong>${esc(l.titulo)}</strong><small>${esc([l.autor, l.inicio ? 'Lendo' : '', l.quando && !doAno(l, ano) ? `Para ${l.quando}` : ''].filter(Boolean).join(' · '))}</small></span></label>`).join('');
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
  escolha.close(); desenhar(); avisar(n ? `Meta de ${ano}: ${livros(n)} para ler.` : `Nenhum livro escolhido para ${ano}.`);
});
// O que está preenchido agora, sem contar a busca: se mudou desde a abertura, fechar pede confirmação.
let aoAbrir = '';
const preenchido = () => JSON.stringify([[...new FormData(form)].filter(([k]) => !['achar', 'arquivo'].includes(k)), ui.capa]);
const podeFechar = () => preenchido() === aoAbrir || confirm('Fechar sem salvar? O que você preencheu será perdido.');
export const fechar = () => { if (janela.open && podeFechar()) janela.close(); };
janela.addEventListener('cancel', (e) => { if (e.target === janela && !podeFechar()) e.preventDefault(); });
export function abrir(id, situacao, para) {
  const l = estado.livros.find((x) => x.id === id);
  ui.editando = l ? id : null; ui.capa = l?.capa || '';
  form.reset(); $('#erro').textContent = '';
  // Um gênero removido das listas continua disponível nos livros que já o usam.
  const opcoes = (lista, atual) => ['', ...new Set([...lista, ...(atual ? [atual] : [])])].map((o) => `<option value="${esc(o)}">${esc(o) || 'Não informado'}</option>`).join('');
  form.genero.innerHTML = opcoes(estado.config.generos, l?.genero);
  form.formato.innerHTML = opcoes(estado.config.formatos, l?.formato);
  $('#notas').innerHTML = campoNota(l?.nota || 0);
  if (l) ['titulo', 'autor', 'inicio', 'termino', 'genero', 'formato'].forEach((k) => { form[k].value = l[k]; });
  const anoQuer = l?.quando || String(para || ''), hoje = new Date().getFullYear();
  form.quando.innerHTML = [['', 'Sem previsão'], ...[...new Set([...(anoQuer ? [Number(anoQuer)] : []), hoje, hoje + 1, hoje + 2, hoje + 3])].sort().map((a) => [a, a])].map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
  form.quando.value = anoQuer;
  form.favorito.checked = !!l?.favorito;
  $('#janela-titulo').textContent = l ? 'Editar livro' : 'Novo livro';
  $('#excluir').hidden = !l;
  // Um livro novo começa na lista que está aberta na estante.
  form.situacao.value = l ? (l.termino ? 'lido' : l.inicio ? 'lendo' : 'quero') : situacao || (rota() === 'estante' && ui.aba === 'quero' ? 'quero' : 'lendo');
  if (!l) form.inicio.value = hojeISO();
  // Num livro que já existe, a busca troca só a capa: título e autor ficam como a pessoa escreveu.
  $('#achar-rotulo').textContent = l ? 'Buscar capa' : 'Buscar livro'; form.achar.value = l ? `${l.titulo} ${l.autor}`.trim() : '';
  mostrarAchados([]); ui.buscaLivro = 0;
  previa(); situar(); aoAbrir = preenchido(); janela.showModal(); janela.scrollTop = 0; (l ? form.titulo : form.achar).focus();
}
function mostrarAchados(lista, aviso = '') {
  ui.achados = lista; $('#achar-aviso').textContent = aviso;
  $('#achados').innerHTML = lista.map((l, i) => `<button type="button" data-acao="usarAchado" data-id="${i}">${capa({ capa: l.miniatura, titulo: l.titulo })}<span><strong>${esc(l.titulo)}</strong><span class="suave">${esc([l.autor, l.editora].filter(Boolean).join(' · '))}</span></span></button>`).join('');
}
export async function achar() {
  const texto = form.achar.value.trim(), botao = $('[data-acao="achar"]'), vez = ui.buscaLivro = Date.now();
  if (texto.length < 2) { mostrarAchados([], 'Escreva o título, o autor ou o ISBN.'); form.achar.focus(); return; }
  mostrarAchados([], 'Buscando edições brasileiras…'); botao.disabled = true;
  let lista = [], aviso;
  try {
    lista = await Busca.procurar(texto);
    const l = ui.editando && estado.livros.find((x) => x.id === ui.editando);
    if (!lista.length && l && texto === `${l.titulo} ${l.autor}`.trim()) lista = await Busca.procurar(l.titulo);
    if (ui.editando) lista = lista.filter((x) => x.capa);
    aviso = lista.length ? `${ui.editando ? 'Toque na capa certa.' : 'Toque no livro certo.'} Dados da Open Library.`
      : ui.editando ? 'Não encontrei capa de edição brasileira. Tente só o título ou escolha uma foto.' : 'Não encontrei edição brasileira. Confira a grafia, acrescente o autor ou preencha à mão.';
  } catch { aviso = 'Não consegui buscar agora. Tente de novo ou preencha à mão.'; }
  botao.disabled = false;
  if (vez === ui.buscaLivro) mostrarAchados(lista, aviso);
}
export function usarAchado(l) {
  if (!ui.editando) { form.titulo.value = l.titulo; form.autor.value = l.autor; }
  ui.capa = l.capa || (ui.editando ? ui.capa : ''); form.arquivo.value = ''; previa();
  mostrarAchados([], ui.editando ? 'Capa trocada. Falta salvar.' : l.capa ? 'Preenchido. Confira antes de salvar.' : 'Preenchido, mas sem capa. Se quiser, escolha uma foto.');
  form.titulo.focus({ preventScroll: true }); janela.scrollTop = 0;
}
form.achar.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (!$('[data-acao="achar"]').disabled) achar(); } });
form.addEventListener('input', (e) => { if (['titulo', 'autor'].includes(e.target.name)) previa(); if (e.target.name === 'situacao') { situar(); ['inicio', 'termino'].forEach((k) => { if (!form[k].value) form[k].value = hojeISO(); }); } });
form.arquivo.addEventListener('change', (e) => lerImagem(e.target.files[0], 300, false, (d) => { ui.capa = d; previa(); }));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = Object.fromEntries(['titulo', 'autor', 'inicio', 'termino', 'genero', 'formato'].map((k) => [k, form[k].value.trim()]));
  const lido = form.situacao.value === 'lido', quer = form.situacao.value === 'quero';
  if (!lido) v.termino = '';
  if (quer) v.inicio = '';
  // Ao começar ou terminar o livro, o ano escolhido continua: é assim que ele segue no quadro da meta.
  v.quando = quer ? form.quando.value : estado.livros.find((x) => x.id === ui.editando)?.quando || '';
  const falha = !v.titulo ? ['titulo', 'Escreva o nome do livro.'] : quer ? null : !v.inicio ? ['inicio', 'Informe a data de início.'] : !dataCerta(v.inicio) ? ['inicio', ANO_ERRADO]
    : lido && !v.termino ? ['termino', 'Informe a data de término.'] : lido && !dataCerta(v.termino) ? ['termino', ANO_ERRADO] : lido && v.termino < v.inicio ? ['termino', 'O término não pode ser antes do início.'] : null;
  if (falha) { $('#erro').textContent = falha[1]; form[falha[0]].focus(); return; }
  const l = { ...estado.livros.find((x) => x.id === ui.editando), ...v, nota: v.termino ? Number(form.nota.value) : 0, favorito: form.favorito.checked, capa: ui.capa, id: ui.editando || `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` };
  if (ui.editando) estado.livros = estado.livros.map((x) => (x.id === l.id ? l : x)); else estado.livros.push(l);
  Banco.salvarLivro(l);
  const novo = !ui.editando, d = l.termino || l.inicio;
  janela.close();
  // A estante abre onde o livro novo está.
  avisar(novo ? `${l.titulo} está ${quer ? 'em Quero ler' : 'na estante'}.` : 'Livro salvo.');
  if (novo) { ui.busca = ''; ui.filtros = semFiltros(); ui.aba = lido ? 'lidos' : form.situacao.value; if (d) { if (ui.mes >= 0) ui.mes = mesDe(d); ui.ano = anoDe(d); } if (rota() !== 'estante') { location.hash = '#/estante'; return; } }
  desenhar();
});
