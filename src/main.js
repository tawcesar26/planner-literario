// Ponto de partida: liga os módulos e abre o site.
import './acoes.js';
import './arraste.js';
import { Banco } from './dados/banco.js';
import { ui } from './dados/estado.js';
import { desenhar } from './navegacao.js';
import { Importar } from './telas/importar.js';
import { $, hora, tela } from './util.js';

addEventListener('hashchange', () => { ui.busca = ''; Importar.recomecar(); desenhar(); scrollTo(0, 0); tela.focus({ preventScroll: true }); });
Banco.abrir();
setInterval(() => { const h = $('#hora'); if (h) h.textContent = hora(); }, 10000);
