// Arrumar a página inicial, sem botão de salvar: a tela fica parada onde a pessoa está mexendo.
import { blocosDoModelo, perfilNoTopo } from './blocos.js';
import { Banco } from './dados/banco.js';
import { estado, ui } from './dados/estado.js';
import { desenhar } from './navegacao.js';
import { avisar, tela } from './util.js';

const bloco = (id) => tela.querySelector(`[data-bloco="${id}"]`);
const alturaDe = (s) => tela.querySelector(s)?.getBoundingClientRect().top;
/** Redesenha e rola o tanto que o elemento andou: ele continua no mesmo ponto da tela. */
function desenharParado(s) {
  const antes = s && alturaDe(s); desenhar();
  const depois = s && alturaDe(s);
  if (antes !== undefined && depois !== undefined && s) scrollBy(0, depois - antes);
}
function destacar(id) {
  const b = bloco(id); if (!b) return;
  b.classList.add('mexido'); b.scrollIntoView({ block: 'nearest' });
}
/** Muda a ordem, a largura ou a lista de blocos; desenhar já grava. `parado` é o que não pode sair do lugar na tela. */
function mudarHome(mudar, parado) { estado.config.home = perfilNoTopo(mudar(structuredClone(estado.config.home))); desenharParado(parado); }
export function moverBloco(id, passo) {
  mudarHome((h) => { const i = h.findIndex(([b]) => b === id); [h[i], h[i + passo]] = [h[i + passo], h[i]]; return h; }, `[data-bloco="${id}"]`);
  destacar(id);
  // Na ponta, a seta usada se apaga: o foco do teclado passa para a outra.
  if (!tela.contains(document.activeElement)) bloco(id).querySelector('[data-acao="subir"]:enabled, [data-acao="descer"]:enabled')?.focus({ preventScroll: true });
}
/** O bloco arrastado assume o lugar do outro. */
export function soltarBloco(id, noLugarDe) {
  mudarHome((h) => { const onde = (x) => h.findIndex(([b]) => b === x), ate = onde(noLugarDe); h.splice(ate, 0, ...h.splice(onde(id), 1)); return h; });
  destacar(id);
}
export function mostrarBloco(id) { mudarHome((h) => [...h, [id, ['perfil', 'listas'].includes(id) ? 'inteira' : 'meia']]); destacar(id); }
export const ocultarBloco = (id) => mudarHome((h) => h.filter(([b]) => b !== id));
export const mudarLargura = (id) => mudarHome((h) => h.map(([b, w]) => [b, b === id ? (w === 'meia' ? 'inteira' : 'meia') : w]), `[data-bloco="${id}"]`);
/** Meta do ano com ou sem a planta, no mesmo lugar e na mesma largura. */
export function trocarPlanta(id) {
  const outro = id === 'meta' ? 'metaSimples' : 'meta';
  mudarHome((h) => h.map(([b, w]) => [b === id ? outro : b, w]));
  bloco(outro).querySelector('[data-acao="planta"]').focus({ preventScroll: true });
}
export const usarModelo = (id) => mudarHome(() => blocosDoModelo(id), '.modelos');
/** Desfaz a última mudança dos blocos, de Personalizar ou das metas. */
export function desfazerAjuste() {
  if (!Banco.desfazer()) return;
  desenharParado(alturaDe('.modelos') < innerHeight ? '.modelos' : '');
  if (!ui.editarHome) avisar('Desfeito.', Banco.podeDesfazer() ? ['Desfazer mais uma', desfazerAjuste] : null);
}
export function editarHome() {
  // O primeiro bloco à vista segura a posição ao entrar e ao sair da edição.
  const b = scrollY > 80 && [...tela.querySelectorAll('.bloco')].find((x) => x.getBoundingClientRect().bottom > 120);
  ui.editarHome = !ui.editarHome; Banco.esquecerMudancas();
  desenharParado(b ? `[data-bloco="${b.dataset.bloco}"]` : '');
  tela.querySelector('[data-acao="editarHome"]').focus({ preventScroll: true });
}
