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
export const decimal = (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const dias = (l) => Math.round((Date.parse(l.termino) - Date.parse(l.inicio)) / 864e5) + 1;
export const hora = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
export const hojeISO = () => { const h = new Date(); return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`; };
export const semAcento = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export async function copiar(t, aviso) {
  try { await navigator.clipboard.writeText(t); avisar(aviso); } catch { prompt('Copie o link:', t); }
}
let relogioAviso;
export function avisar(texto) {
  const a = $('#aviso'); a.textContent = texto; a.classList.add('visivel');
  clearTimeout(relogioAviso); relogioAviso = setTimeout(() => a.classList.remove('visivel'), 4000);
}
