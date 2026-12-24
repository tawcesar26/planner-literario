// Arrastar blocos da página inicial e a dica que segue o ponteiro.
import { BLOCOS } from './blocos.js';
import { estado } from './dados/estado.js';
import { desenhar } from './navegacao.js';
import { $, tela } from './util.js';

// O destino fica destacado e a ordem só muda ao soltar: o bloco assume o lugar do destacado.
let arraste = null;
function passoArraste() {
  if (!arraste) return;
  const { bloco, x, y } = arraste;
  if (y < 90) scrollBy(0, -10); else if (y > innerHeight - 90) scrollBy(0, 10);
  const alvo = document.elementFromPoint(x, y)?.closest('.bloco');
  if (alvo !== arraste.alvo) {
    arraste.alvo?.classList.remove('destino'); arraste.alvo = alvo;
    if (alvo && alvo !== bloco) alvo.classList.add('destino');
  }
  flutuante.hidden = false; flutuante.textContent = BLOCOS[bloco.dataset.bloco][0];
  flutuante.style.left = `${Math.min(x + 14, innerWidth - flutuante.offsetWidth - 8)}px`; flutuante.style.top = `${y + 14}px`;
  requestAnimationFrame(passoArraste);
}
function soltar(valeu) {
  if (!arraste) return;
  const { bloco, x, y } = arraste, alvo = document.elementFromPoint(x, y)?.closest('.bloco'), h = estado.config.home;
  arraste = null; flutuante.hidden = true;
  if (valeu && alvo && alvo !== bloco) {
    const de = h.findIndex(([b]) => b === bloco.dataset.bloco), ate = h.findIndex(([b]) => b === alvo.dataset.bloco);
    h.splice(ate, 0, ...h.splice(de, 1));
  }
  desenhar();
}
tela.addEventListener('pointerdown', (e) => {
  const bloco = e.button === 0 && e.target.closest('.alca')?.closest('.bloco');
  if (!bloco) return;
  e.preventDefault(); bloco.classList.add('arrastando');
  arraste = { bloco, alvo: null, x: e.clientX, y: e.clientY }; passoArraste();
});
document.addEventListener('pointermove', (e) => { if (arraste) { arraste.x = e.clientX; arraste.y = e.clientY; } });
document.addEventListener('pointerup', (e) => { if (arraste) { arraste.x = e.clientX; arraste.y = e.clientY; soltar(true); } });
document.addEventListener('pointercancel', () => soltar(false));

const flutuante = $('#dica-grafico');
const esconder = () => { if (!arraste) flutuante.hidden = true; };
let relogioDica, toque = null;
function mostrarDica(e) {
  clearTimeout(relogioDica);
  const dedo = e.pointerType !== 'mouse';
  // No toque, o alvo do evento é sempre onde o dedo começou.
  const alvo = (dedo ? document.elementFromPoint(e.clientX, e.clientY) : e.target)?.closest?.('[data-dica]'); flutuante.hidden = !alvo; if (!alvo) return;
  flutuante.textContent = alvo.dataset.dica;
  const x = dedo ? e.clientX - flutuante.offsetWidth / 2 : e.clientX + 12, y = e.clientY - (dedo ? 64 : 40);
  flutuante.style.left = `${Math.max(8, Math.min(x, innerWidth - flutuante.offsetWidth - 8))}px`; flutuante.style.top = `${y < 8 ? e.clientY + 24 : y}px`;
}
document.addEventListener('pointerdown', (e) => { toque = e.pointerType !== 'mouse' && e.target.closest?.('[data-dica]') ? { x: e.clientX, y: e.clientY } : null; if (e.pointerType !== 'mouse') esconder(); });
document.addEventListener('pointermove', (e) => {
  if (arraste) return;
  if (e.pointerType === 'mouse') return mostrarDica(e);
  // Dedo de lado lê mês a mês; para cima ou para baixo é a página rolando.
  if (toque && Math.abs(e.clientX - toque.x) > Math.abs(e.clientY - toque.y)) mostrarDica(e);
});
// Sem o dedo, a dica fica só o tempo de ler.
document.addEventListener('pointerup', (e) => { if (!toque) return; toque = null; mostrarDica(e); relogioDica = setTimeout(esconder, 2500); });
document.addEventListener('pointercancel', () => { toque = null; esconder(); });
addEventListener('scroll', esconder, { passive: true });
document.documentElement.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') esconder(); });
