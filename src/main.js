// Ponto de partida: liga os módulos e abre o site.
import './acoes.js';
import './arraste.js';
import { Banco } from './dados/banco.js';
import { ui } from './dados/estado.js';
import { desenhar } from './navegacao.js';
import { Importar } from './telas/importar.js';
import { guardarAnotacao } from './telas/livro.js';
import { $, hora, tela } from './util.js';

addEventListener('hashchange', (e) => {
  guardarAnotacao();
  // Abrir um livro e voltar devolve a pessoa ao mesmo ponto, com a mesma busca.
  const v = ui.volta, noLivro = location.hash.startsWith('#/livro/'), voltou = v && e.oldURL.includes('#/livro/') && (location.hash || '#/painel') === v.hash;
  // Quem sai da Estante e volta pelo menu de baixo encontra o mesmo ano e o mesmo ponto. A busca não volta: com ela, o ponto seria outro.
  if (e.oldURL?.endsWith('#/estante')) ui.estante = { ano: ui.ano, filtrosAbertos: ui.filtrosAbertos, y: ui.busca ? 0 : scrollY };
  const antes = ui.pelaBarra && location.hash === '#/estante' && ui.estante; ui.pelaBarra = false;
  if (!noLivro && !voltou) { ui.busca = ''; ui.filtrosAbertos = false; }
  if (antes) { ui.ano = antes.ano; ui.filtrosAbertos = antes.filtrosAbertos; }
  // Sair do Início termina a edição: tudo já foi salvo.
  if (ui.editarHome && !['', '#/painel'].includes(location.hash)) { ui.editarHome = false; Banco.esquecerMudancas(); }
  if (!location.hash.startsWith('#/lista/')) ui.ordenando = false;
  if (location.hash === '#/conquistas') ui.ano = new Date().getFullYear(); // abre sempre no ano atual
  Importar.recomecar(); desenhar(); scrollTo(0, voltou ? v.y : antes ? antes.y : 0);
  ((voltou && [...tela.querySelectorAll('[data-acao="livro"]')].find((x) => x.dataset.id === v.id)) || tela).focus({ preventScroll: true });
});
Banco.abrir();
setInterval(() => { const h = $('#hora'); if (h) h.textContent = hora(); }, 10000);
