// A sala do castelo: o desenho de fundo e o que se mexe nela. As medidas são as do desenho, de 640 x 340; --k é o tamanho de um ponto dele na tela.
import { pompom } from './pompom.js';
import acesa from './img/castelo/acesa.webp';
import baixa from './img/castelo/baixa.webp';
import brasa from './img/castelo/brasa.webp';
import chama from './img/castelo/chama.webp';
import fogo from './img/castelo/fogo.webp';
import horacio from './img/castelo/horacio.webp';
import lenha from './img/castelo/lenha.webp';
import velas from './img/castelo/velas.webp';

const peca = (classe, img, x, y, w, h, mais = '') => `<i class="${classe}" style="--x:${x};--y:${y};--w:${w};--h:${h};${img ? `background-image:url(${img})` : ''}${mais}"></i>`;
const PAVIOS = [[7, 15], [23, 11], [39, 17], [60, 13], [76, 18], [92, 12]], ESTRELAS = [[140, 90], [152, 74], [163, 104], [146, 118], [168, 66], [182, 70], [157, 128]];
export const castelo = () => `<div class="palco" aria-hidden="true">
  <img class="sala" src="${baixa}" alt=""><img class="sala acesa" src="${acesa}" alt="">
  ${ESTRELAS.map(([x, y], i) => peca('brilha', '', x, y, 1, 1, `animation-delay:${-i * 0.9}s`)).join('')}
  ${peca('quadros fogo', fogo, 288, 196, 64, 62)}${peca('quadros brasa', brasa, 288, 196, 64, 62)}${peca('peca', lenha, 288, 243, 64, 18)}
  ${peca('peca', velas, 267, 117, 100, 22)}${PAVIOS.map(([x, a], i) => `<span class="vela" data-vela="${i + 1}">${peca('luz', '', 267 + x - 15, 117 + 21 - a - 24, 30, 30)}${peca('quadros chama', chama, 267 + x - 4, 117 + 21 - a - 13, 9, 13, `;animation-delay:${-i * 0.13}s`)}</span>`).join('')}
  ${peca('horacio', horacio, 240, 22, 24, 32)}<i class="clarao"></i></div>
  <button class="dele" type="button" data-acao="puxarConversa" aria-label="Conversar com o Conde Pompom">${pompom('aria-hidden="true"')}</button>`;
