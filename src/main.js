// Ponto de partida: liga os módulos e abre o site.
import './acoes.js';
import './arraste.js';
import { Conta } from './conta.js';
import { ui } from './dados/estado.js';
import { Planilha } from './dados/planilha.js';
import { desenhar, mostrarPagina } from './navegacao.js';
import { $, avisar, hora, tela } from './util.js';

// O convite do link é lido antes de a tela ser desenhada, aqui e a cada mudança de endereço.
Conta.lerDaBarra(); addEventListener('hashchange', Conta.lerDaBarra);
addEventListener('hashchange', () => { ui.busca = ''; desenhar(); scrollTo(0, 0); tela.focus({ preventScroll: true }); });
Planilha.abrir().then(async () => {
  const conta = Planilha.conta();
  if (!conta || conta.papel === 'admin') return desenhar();
  ui.abrindo = true; desenhar();
  const relogio = setTimeout(() => { $('#demora').hidden = ui.carregando; }, 8000);
  await Planilha.atualizar().catch(() => {});
  clearTimeout(relogio);
  const naCopia = ui.abrindo && !ui.carregando && $('#situacao').dataset.estado === 'erro';
  mostrarPagina();
  if (naCopia) avisar(`${$('#situacao').textContent}: estes são os dados salvos neste aparelho.`);
});
setInterval(() => { const h = $('#hora'); if (h) h.textContent = hora(); }, 10000);
