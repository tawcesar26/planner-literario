// Utilidades sem relação com os livros: elementos da página, textos, datas e avisos.
export const $ = (s) => document.querySelector(s);
export const tela = $('#tela'), janela = $('#janela'), form = $('#form');
export const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
export const livros = (n) => plural(n, 'livro', 'livros');
export const mesDe = (d) => Number(d.slice(5, 7)) - 1;
export const anoDe = (d) => Number(d.slice(0, 4));
export const dataCurta = (d) => (d ? `${d.slice(8)}/${d.slice(5, 7)}` : '');
// Com o ano quando não é o atual: 10/12 ou 20/12/2025.
export const dataComAno = (d) => (d && anoDe(d) !== new Date().getFullYear() ? `${dataCurta(d)}/${d.slice(0, 4)}` : dataCurta(d));
// Campos que só são gravados quando têm valor, já conferidos (ver livroValido em firestore.rules).
export function opcionais(l) {
  const numero = (v) => Number.isInteger(v) && v > 0 && v <= 20000, o = {}, notas = String(l.anotacoes ?? '').trim().slice(0, 5000);
  if (/^[12]\d{3}$/.test(l.quando)) o.quando = l.quando;
  if (numero(l.paginas)) o.paginas = l.paginas;
  // A página atual só faz sentido durante a leitura.
  if (l.inicio && !l.termino && numero(l.pagina)) o.pagina = Math.min(l.pagina, o.paginas || 20000);
  if (notas) o.anotacoes = notas;
  const data = (d) => /^[12]\d{3}-\d{2}-\d{2}$/.test(d), passadas = (Array.isArray(l.leituras) ? l.leituras : []).filter((r) => data(r?.inicio) && (!r.termino || (data(r.termino) && r.termino >= r.inicio))).slice(-100)
    .map((r) => ({ inicio: r.inicio, termino: r.termino || '', nota: Math.min(5, Math.max(0, Math.round(Number(r.nota) * 2) / 2 || 0)), ...(/^[12]\d{3}$/.test(r.quando) && { quando: r.quando }), ...(numero(r.pagina) && !r.termino && { pagina: r.pagina }) }));
  if (passadas.length) o.leituras = passadas;
  return o;
}
// Guarda a leitura atual entre as anteriores. Nada que troque a situação de um livro pode apagar datas ou nota sem passar por aqui.
export function guardarLeitura(l) {
  if (!l.inicio) return;
  const { inicio, termino, nota, quando, pagina } = l;
  l.leituras = [...(l.leituras || []), { inicio, termino, nota: nota || 0, ...(termino && quando && { quando }), ...(!termino && pagina && { pagina }) }].sort((a, b) => a.inicio.localeCompare(b.inicio));
}
// A leitura que ficou pela metade, se foi a última: é ela que Continuar retoma, com o início e a página de antes.
export const interrompida = (l) => { const r = l?.leituras?.at(-1); return !l?.inicio && r && !r.termino ? r : null; };
export function retomar(l) {
  const r = interrompida(l); if (!r) return false;
  l.leituras = l.leituras.filter((x) => x !== r); l.inicio = r.inicio; l.pagina = r.pagina || 0; return true;
}
export const decimal = (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const dias = (l) => Math.round((Date.parse(l.termino) - Date.parse(l.inicio)) / 864e5) + 1;
export const hora = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
export const diaISO = (h) => `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`;
export const hojeISO = () => diaISO(new Date());
export const semAcento = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// As perguntas do app, no lugar das janelas do navegador, que têm a cara do aparelho e mostram o endereço do site.
const certeza = $('#certeza');
// O gesto de voltar é um não.
addEventListener('popstate', () => certeza.close());
function perguntar(titulo, corpo, botoes) {
  if (certeza.open) return Promise.resolve(false);
  certeza.innerHTML = `<form method="dialog"><div class="janela-topo"><h2 id="certeza-titulo">${esc(titulo)}</h2><button class="fechar" value="" aria-label="Fechar">×</button></div>${corpo}<div class="janela-pe">${botoes}</div></form>`;
  certeza.returnValue = ''; certeza.showModal();
  return new Promise((ok) => { certeza.addEventListener('close', () => ok(certeza.returnValue === 'sim'), { once: true }); });
}
/** Pergunta antes de algo que não tem volta. A resposta só é `true` se a pessoa tocar no botão da ação. */
export const confirmar = (titulo, texto, botao, desistir = 'Cancelar') => perguntar(titulo, `<p class="suave" id="certeza-texto">${esc(texto)}</p>`, `<button class="botao claro" value="" autofocus>${esc(desistir)}</button><button class="botao" value="sim">${esc(botao)}</button>`);
export async function copiar(t, aviso) {
  try { await navigator.clipboard.writeText(t); avisar(aviso); } catch {
    perguntar('Copie o link', `<p class="suave" id="certeza-texto">Não consegui copiar sozinho. Selecione e copie o endereço abaixo.</p><input readonly value="${esc(t)}" aria-label="Endereço">`, '<button class="botao" value="" autofocus>Fechar</button>');
    $('#certeza input').select();
  }
}
let relogioAviso;
// Só onde há mouse ou teclado: no toque, o foco posto pelo código faz o iPhone abrir de novo a lista, a cor ou o teclado.
export const focar = (e) => { if (!matchMedia('(pointer:coarse)').matches) e?.focus({ preventScroll: true }); };
/** `acao` é um botão dentro do aviso, como [rótulo, função]; com ele, o aviso fica mais tempo na tela. */
export function avisar(texto, acao) {
  const a = $('#aviso'), sumir = () => a.classList.remove('visivel'); a.textContent = texto;
  if (acao) {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: acao[0] });
    b.addEventListener('click', () => { sumir(); acao[1](); if (!document.querySelector('dialog[open]')) tela.focus({ preventScroll: true }); }); a.append(b);
  }
  a.classList.add('visivel'); clearTimeout(relogioAviso); relogioAviso = setTimeout(sumir, acao ? 8000 : 4000);
}
