// Quadro Perfil do Início: capa, foto, nome e uma frase.
import { CAPAS_PRONTAS } from './capas-prontas.js';
import { lendo, lidos, quero } from './calculos.js';
import { Banco } from './dados/banco.js';
import { buscarImagem, enderecoDaCapa, idDaCapa } from './dados/capas.js';
import { estado, ui } from './dados/estado.js';
import { ICONES } from './pecas.js';
import { $, esc } from './util.js';

const PADRAO = { capa: 'estante', foto: '', frase: '' };
const atual = () => ({ ...PADRAO, ...estado.config.perfil });
// A imagem enviada chega depois: até lá, fica o fundo do tema. Se ela não existir mais, a foto volta a ser o mascote.
function enviada(c) {
  const pronta = enderecoDaCapa(c); if (pronta) return `<img src="${esc(pronta)}" alt="">`;
  buscarImagem(c).then((url) => document.querySelectorAll(`[data-enviada="${CSS.escape(c)}"]`).forEach((i) => {
    if (url) { i.src = url; i.hidden = false; } else if (i.closest('.perfil-foto')) i.outerHTML = mascote();
  }));
  return `<img data-enviada="${esc(c)}" alt="" hidden>`;
}
const mascote = () => `<img src="${esc(estado.config.mascote)}" alt="">`;
const capaDe = (c) => (Object.hasOwn(CAPAS_PRONTAS, c) ? CAPAS_PRONTAS[c][1] : enviada(c)), fotoDe = (f) => (f ? enviada(f) : mascote());
export function quadroPerfil() {
  const p = atual(), numeros = [[lidos().length, `${lidos().length === 1 ? 'lido' : 'lidos'} em ${ui.ano}`], [lendo().length, 'lendo'], [quero().length, 'quero ler']];
  return `<div class="cartao perfil"><div class="perfil-capa">${capaDe(p.capa)}</div>
    <button class="perfil-editar" type="button" data-acao="editarPerfil" aria-label="Editar perfil" title="Editar perfil">${ICONES.lapis}</button>
    <div class="perfil-corpo"><span class="perfil-foto">${fotoDe(p.foto)}</span>
      <div class="perfil-nome"><h2>${esc(Banco.conta().nome)}</h2>${p.frase ? `<p class="suave">${esc(p.frase)}</p>` : ''}</div>
      <ul class="perfil-numeros">${numeros.map(([n, rotulo]) => `<li><strong>${n}</strong> ${rotulo}</li>`).join('')}</ul></div></div>`;
}

/* ---------- Editar perfil ---------- */
export const janela = $('#perfil');
const form = $('#form-perfil');
let novo = null, pedido = 0;
$('#capas-prontas').innerHTML = Object.entries(CAPAS_PRONTAS).map(([k, [nome, desenho]]) => `<button type="button" data-capa-pronta="${k}"><span>${desenho}</span>${nome}</button>`).join('');
function mostrar() {
  $('#previa-capa').innerHTML = capaDe(novo.capa); $('#previa-foto').innerHTML = fotoDe(novo.foto); $('#tirar-foto').hidden = !novo.foto;
  form.querySelectorAll('[data-capa-pronta]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.capaPronta === novo.capa));
}
export function editarPerfil() { novo = atual(); pedido++; form.frase.value = novo.frase; $('#erro-perfil').textContent = ''; mostrar(); janela.showModal(); }
// Recorta pelo centro e reduz até caber no limite de cada imagem no banco (60 mil caracteres, em firestore.rules).
async function recortar(arq, largura, altura) {
  const url = URL.createObjectURL(arq), im = new Image(); im.src = url;
  try {
    await im.decode();
    const l = im.naturalWidth || 400, a = im.naturalHeight || 400, corte = Math.min(l / largura, a / altura), q = document.createElement('canvas'), c = q.getContext('2d');
    for (let escala = Math.min(1, corte); ; escala *= 0.9) {
      q.width = Math.max(1, Math.round(largura * escala)); q.height = Math.max(1, Math.round(altura * escala));
      c.fillStyle = '#fff'; c.fillRect(0, 0, q.width, q.height);
      c.drawImage(im, (l - largura * corte) / 2, (a - altura * corte) / 2, largura * corte, altura * corte, 0, 0, q.width, q.height);
      const dados = q.toDataURL('image/jpeg', 0.75); if (dados.length < 58000) return dados;
    }
  } finally { URL.revokeObjectURL(url); }
}
form.addEventListener('change', async (e) => {
  const qual = e.target.dataset.imagem, arq = e.target.files?.[0]; if (!qual || !arq) return;
  const este = pedido; e.target.value = ''; $('#erro-perfil').textContent = '';
  try {
    const dados = await (qual === 'capa' ? recortar(arq, 1200, 400) : recortar(arq, 320, 320));
    if (este === pedido) { novo[qual] = dados; mostrar(); } // a janela pode ter sido reaberta enquanto a imagem era lida
  } catch { if (este === pedido) $('#erro-perfil').textContent = 'Não consegui abrir essa imagem.'; }
});
form.addEventListener('click', (e) => {
  const b = e.target.closest('[data-capa-pronta]');
  if (b) { novo.capa = b.dataset.capaPronta; mostrar(); } else if (e.target.id === 'tirar-foto') { novo.foto = ''; mostrar(); }
});
form.addEventListener('submit', (e) => { e.preventDefault(); janela.close(); Banco.guardarPerfil({ ...novo, frase: form.frase.value }); });
