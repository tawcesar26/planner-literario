// Conquistas: o cacto da meta e as medalhas, do ano escolhido e de sempre.
import { conquistas as todas, faltam, ganhas, METAIS, proxima } from '../conquistas.js';
import { estado, ui } from '../dados/estado.js';
import { fasesDoCacto, quadroDoCacto } from '../meta.js';
import { seletorAno } from '../pecas.js';
import { $, dataCurta, esc, plural } from '../util.js';

const DESENHOS = {
  ano: '<rect x="4" y="5.500" width="16" height="14.500" rx="2"/><path d="M4 10h16M8 3.500v4M16 3.500v4M9 15l2 2 4-4"/>',
  livros: '<path d="M12 7c-2-1.600-4.500-2-8-2v13c3.500 0 6 .4 8 2 2-1.600 4.500-2 8-2V5c-3.500 0-6 .4-8 2zM12 7v13"/>',
  autores: '<circle cx="12" cy="12" r="8.500"/><path d="m15.700 8.300-2.200 5.200-5.200 2.200 2.200-5.200z"/>',
  metas: '<path d="M19.300 10.500A8.300 8.300 0 1 1 13.500 4.700M15 12.200A4 4 0 1 1 11.800 9"/><path d="m11 13 6.500-6.500M17.500 6.500V3.500L20.500 1v2.500H23L20.500 6.500z"/>',
};
// A borda ondulada da medalha: 14 arcos ao redor de um círculo.
const ONDAS = (() => {
  const p = Array.from({ length: 14 }, (_, i) => { const a = (2 * Math.PI * i) / 14 - Math.PI / 2; return `${(40 + 31 * Math.cos(a)).toFixed(1)} ${(38 + 31 * Math.sin(a)).toFixed(1)}`; });
  return `M${p[0]}${[...p.slice(1), p[0]].map((x) => `A7.5 7.5 0 0 1 ${x}`).join('')}z`;
})();
const medalha = (id, nivel, ganha) => `<svg class="medalha ${METAIS[nivel].toLowerCase()} ${ganha ? '' : 'falta'}" viewBox="0 0 80 92" aria-hidden="true">${ganha ? '<path class="fita" d="M24 58 17 90l11-6 8 6 4-24zM56 58l7 32-11-6-8 6-4-24z"/>' : ''}<path class="ondas" d="${ONDAS}"/>${ganha ? '<circle class="centro" cx="40" cy="38" r="25"/><path class="reflexo" d="M21 32a20 20 0 0 1 13-13"/>' : ''}<g class="desenho" transform="translate(22 20) scale(1.5)">${DESENHOS[id]}</g></svg>`;

function cartao(c) {
  const n = c.marcos.length, g = ganhas(c), p = proxima(c), resto = !p ? 'Todas ganhas' : `${faltam(p.falta, c.passou)} para ${p.primeira ? 'a primeira' : p.alvo}`;
  return `<li><button class="cartao conquista" type="button" data-acao="conquista" data-id="${c.id}" aria-haspopup="dialog" aria-label="${c.nome}: ${n}. ${g} de ${c.niveis.length} medalhas. ${resto}.">
    <span class="nome-conquista"><strong>${c.nome}</strong><b>${n}</b></span>
    <span class="medalhas">${c.niveis.map((x, i) => `<span class="${i < g ? 'ganha' : ''}">${medalha(c.id, i, i < g)}${x}</span>`).join('')}</span>
    <span class="rumo"><span class="progresso"><b style="width:${p ? (n / p.alvo) * 100 : 100}%"></b></span><small>${resto}</small></span></button></li>`;
}
export function conquistas() {
  const [ano, ...sempre] = todas(), soma = (cs) => `${cs.reduce((s, c) => s + ganhas(c), 0)} de ${plural(cs.reduce((s, c) => s + c.niveis.length, 0), 'medalha', 'medalhas')}`;
  return `<header class="cabeca"><h1>Conquistas</h1></header>
  <section class="parte" aria-labelledby="do-ano"><div class="titulo-parte"><div><h2 id="do-ano">Do ano</h2><p class="suave">${soma([ano])}</p></div>${seletorAno()}</div>
    <div class="meta-e-ano">${quadroDoCacto()}<ul class="conquistas">${cartao(ano)}</ul></div></section>
  <section class="parte" aria-labelledby="de-sempre"><div class="titulo-parte"><div><h2 id="de-sempre">De sempre</h2><p class="suave">${soma(sempre)}, somando todos os anos</p></div></div>
    <ul class="conquistas">${sempre.map(cartao).join('')}</ul></section>`;
}

/* ---------- janela ---------- */
export const janela = $('#conquista');
/** Cada medalha com o livro e o dia em que foi ganha, ou quanto falta. */
export function abrirConquista(id) {
  const c = todas().find((x) => x.id === id), n = c.marcos.length, g = ganhas(c);
  $('#conquista-titulo').textContent = c.nome;
  $('#conquista-corpo').innerHTML = `<p class="suave">${c.resumo(n)}</p><ul>${c.niveis.map((x, i) => {
    const m = i < g && c.marcos[x - 1];
    return `<li class="${m ? 'ganha' : ''}">${medalha(id, i, !!m)}<span><strong>${METAIS[i]}: ${c.unidade(x)}</strong><small>${m ? esc(m.titulo) : faltam(x - n, c.passou)}</small></span>${m ? `<small>${dataCurta(m.termino)}/${m.termino.slice(0, 4)}</small>` : ''}</li>`;
  }).join('')}</ul>`;
  janela.showModal(); janela.scrollTop = 0;
}
/** O cacto em cada fase, todas se mexendo. Abre na fase de agora; tocar em outra mostra ela grande. */
export function abrirFases() {
  const fases = fasesDoCacto();
  $('#conquista-titulo').textContent = `${estado.config.cacto}, fase por fase`;
  $('#conquista-corpo').innerHTML = `<div class="faixa fase-grande" id="fase-grande" aria-live="polite"></div>
    <div class="fases" role="group" aria-label="Fases">${fases.map((f) => `<button type="button" data-acao="verFase" data-id="${f.fase}" aria-label="${f.jeito}. ${f.quando}.">${f.desenho}<span>${f.fase * 10}%</span></button>`).join('')}</div>`;
  verFase(fases.find((f) => f.atual).fase); janela.showModal(); janela.scrollTop = 0;
}
export function verFase(id) {
  const f = fasesDoCacto()[id];
  $('#fase-grande').innerHTML = `${f.desenho}<div><strong>${f.jeito}</strong><p>${f.quando}</p>${f.atual ? `<span class="etiqueta">${ui.ano < new Date().getFullYear() ? `Em ${ui.ano}` : 'Agora'}</span>` : ''}</div>`;
  janela.querySelectorAll('[data-acao="verFase"]').forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.id) === f.fase));
}
