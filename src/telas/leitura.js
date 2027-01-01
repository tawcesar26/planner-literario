// Leitura: o cronômetro, na sala do castelo, com o Conde Pompom lendo junto.
import { lendo } from '../calculos.js';
import { castelo } from '../castelo.js';
import { aoChegar, aoTerminar, daHistoria, daVela, paginaDele, quando, soltas } from '../companhia.js';
import { comecar, contando, duracao, emLeitura, encerrar, lidoMs, noRelogio, pausar, retomar, voltarAo } from '../cronometro.js';
import { estado } from '../dados/estado.js';
import { Banco } from '../dados/banco.js';
import { desenhar } from '../navegacao.js';
import { capa, ICONES } from '../pecas.js';
import { dizer, emAto, fazer } from '../pompom.js';
import { $, avisar, esc, tela } from '../util.js';

const PREFERE = 'bookie-castelo', jeito = { falas: true, acesa: true, pompom: 0 }; // pompom: os minutos de companhia dele, que dizem em que página do próprio livro ele está
try { Object.assign(jeito, JSON.parse(localStorage.getItem(PREFERE))); } catch { /* sem preferência guardada */ }
// A primeira versão anotava o tempo de cada leitura. Hoje nada disso é guardado.
try { localStorage.removeItem('bookie-leituras-a-enviar'); } catch { /* bloqueado */ }
let escolhido = null, resumo = null, fala = '', some = 0, proxima = 0, velasAntes = 0, deleAntes = null, proximoGesto = 0;
const achar = (id) => estado.livros.find((l) => l.id === id);
const minutos = () => lidoMs() / 6e4, dele = () => paginaDele(jeito.pompom + minutos()), velas = (min) => Math.min(6, Math.floor(min / 10));
const guardarJeito = () => { try { localStorage.setItem(PREFERE, JSON.stringify(jeito)); } catch { /* vale até fechar */ } };
export const fase = () => (emLeitura() ? (contando() ? 'lendo' : 'pausa') : resumo ? 'fim' : 'antes');
/* ---------- a tela ---------- */
const livroDaVez = () => achar(emLeitura()?.livro) || lendo().find((l) => l.id === escolhido) || lendo()[0];
/** Páginas marcadas depois desta leitura, se a pessoa marcou. */
const lidas = () => { const x = achar(resumo.livro); return x && !x.termino ? Math.max(0, (x.pagina || 0) - resumo.de) : 0; };
function painel() {
  const l = livroDaVez(), f = fase();
  if (f === 'fim') {
    const { min, de, livro } = resumo, x = achar(livro), pags = lidas(), lido = !!x?.termino, ultima = x && !lido && x.paginas && x.pagina >= x.paginas;
    const botao = (c, faz, nome) => `<button class="${c}" type="button" data-acao="leitura" data-faz="${faz}">${nome}</button>`, comLivro = (c, acao, nome) => `<button class="${c}" type="button" data-acao="${acao}" data-id="${esc(livro)}">${nome}</button>`;
    const inicio = (c) => botao(c, 'inicio', 'Voltar ao Início'), mais = botao('ligacao', 'mais', 'Continuar lendo');
    const [um, dois, resto] = !x ? [inicio('botao'), '', ''] : lido ? [inicio('botao'), comLivro('botao claro', 'livro', 'Ver o livro'), ''] : ultima ? [comLivro('botao', 'terminei', 'Terminei o livro'), inicio('botao claro'), '']
      : pags ? [inicio('botao'), comLivro('botao claro', 'terminei', 'Terminei o livro'), mais] : [comLivro('botao', 'atualizar', 'Marcar a página'), inicio('botao claro'), mais];
    return `<h2>${duracao(min)} de leitura</h2><p class="qual"><b>${esc(x?.titulo)}</b>${pags ? `<small>${de ? `da página ${de} à ${x.pagina}` : `até a página ${x.pagina}`}</small>` : de ? `<small>desde a página ${de}</small>` : ''}</p><div class="botoes">${um}${dois}</div>${resto}`;
  }
  if (f === 'antes') {
    if (!l) return '<h2>Qual livro vamos ler?</h2><p class="suave">Você não está lendo nenhum livro agora.</p><div class="botoes"><button class="botao" type="button" data-acao="novo">Começar um livro</button></div>';
    return `<div class="da-vez">${capa(l)}<div><strong>${esc(l.titulo)}</strong><small>${l.paginas ? `Página ${l.pagina || 0} de ${l.paginas}` : esc(l.autor)}</small></div>${lendo().length > 1 ? '<button class="ligacao" type="button" data-acao="leitura" data-faz="trocar">Trocar</button>' : ''}</div>
      <div class="botoes"><button class="botao" type="button" data-acao="leitura" data-faz="comecar">Começar a ler</button></div>
      <p class="suave">O tempo continua contando com a tela apagada.</p>`;
  }
  const d = dele();
  return `<p class="sobre">${f === 'pausa' ? 'Em pausa' : 'Lendo'}</p><strong class="tempo" role="timer" aria-label="Tempo de leitura">${noRelogio(lidoMs())}</strong>
    <p class="qual"><b>${esc(l.titulo)}</b>${emLeitura().de ? `<small>desde a página ${emLeitura().de}</small>` : ''}</p>
    <div class="botoes">${f === 'pausa' ? '<button class="botao" type="button" data-acao="leitura" data-faz="retomar">Continuar</button>' : '<button class="botao" type="button" data-acao="leitura" data-faz="pausar">Pausar</button>'}<button class="botao claro" type="button" data-acao="leitura" data-faz="terminar">Terminar</button></div>
    <p class="suave dele-tambem">${frase(d)}</p>`;
}
const frase = (d) => `Pompom está na página ${d.pagina} de ${d.nome}`;
const chave = (k, nome, sobre) => `<button type="button" role="switch" data-acao="leitura" data-faz="${k}" aria-checked="${jeito[k]}"><span>${nome}<small>${sobre}</small></span><i></i></button>`;
/** O livro foi excluído, aqui ou em outro aparelho, ou a conta é outra: não há mais o que contar. */
function semLivro() {
  if (!emLeitura() || Banco.fase() !== 'pronto' || achar(emLeitura().livro)) return false;
  encerrar(); fala = ''; avisar('O livro desta leitura não está na estante, e o relógio parou.'); return true;
}
export function leitura() {
  semLivro(); const f = fase(); if (f === 'fim') falar(achar(resumo.livro)?.termino ? quando('terminou') : aoTerminar(lidas(), resumo.dele), true);
  if (!fala) falar(f === 'antes' ? aoChegar(jeito.pompom) : f === 'pausa' ? quando('pausa') : '', true);
  velasAntes = velas(f === 'fim' ? resumo.min : minutos()); deleAntes = dele();
  return `<h1 class="oculto">Leitura</h1><div class="leitura-tela" data-estado="${f}" data-velas="${velasAntes}"><section class="castelo" aria-label="Sala do castelo">${castelo()}
    <p class="fala ${fala ? '' : 'calada'}" aria-live="polite">${esc(fala)}</p>
    <div class="chaves"><a href="#/painel">${ICONES.esquerda}Início</a><details><summary aria-label="Ajustes da leitura">${ICONES.ajustes}</summary><div>${chave('falas', 'Falas do Pompom', 'Comentários de vez em quando')}${chave('acesa', 'Tela acesa', 'Enquanto você lê')}</div></details></div></section>
    <section class="cartao painel-leitura">${painel()}</section></div>`;
}
// Trocar de fase muda só o painel e a luz: a sala e o Pompom continuam de onde estavam.
function mostrar() {
  const t = tela.querySelector('.leitura-tela'); if (!t) return desenhar();
  t.dataset.estado = fase(); t.querySelector('.painel-leitura').innerHTML = painel(); acender(); pilula();
}
function acender() { const t = tela.querySelector('.leitura-tela'); if (t) t.dataset.velas = velas(fase() === 'fim' ? resumo.min : minutos()); }

/* ---------- ele fala ---------- */
// Enquanto a pessoa lê, a fala some depois de um tempo, para não roubar a atenção.
function falar(texto, calado) {
  fala = texto; some = fase() === 'lendo' ? Date.now() + 11000 : 0;
  const b = tela.querySelector('.castelo .fala'); if (!b || calado) return;
  b.classList.toggle('calada', !texto); if (!texto) return;
  b.textContent = texto; b.classList.remove('falou'); void b.offsetWidth; b.classList.add('falou'); if (fase() !== 'pausa') dizer(texto);
}
export function puxarConversa() { if (fase() !== 'pausa') falar(fase() === 'antes' && fala !== quando('primeira') ? quando('primeira') : fase() === 'fim' ? quando('devagar') : soltas()); }

/* ---------- o que os botões fazem ---------- */
let trava = null;
// Pede ao aparelho para não apagar a tela. Onde não dá, o tempo conta do mesmo jeito.
async function manterAcesa() {
  const quer = jeito.acesa && contando() && !document.hidden && !!tela.querySelector('.castelo');
  if (quer && !trava) { try { trava = await navigator.wakeLock?.request('screen'); trava?.addEventListener('release', () => { trava = null; }); } catch { trava = null; } } else if (!quer && trava) trava.release();
}
document.addEventListener('visibilitychange', manterAcesa);
const qual = $('#qual-livro');
const FAZ = {
  comecar: () => { const l = livroDaVez(); comecar(l.id, l.pagina || 0); resumo = null; proxima = minutos() + 3; falar(quando('comeco')); mostrar(); scrollTo(0, 0); },
  pausar: () => { pausar(); mostrar(); falar(quando('pausa')); }, retomar: () => { retomar(); mostrar(); falar(quando('volta')); },
  // Nada fica guardado: o tempo aparece na tela e some. Só o Pompom lembra em que página do livro dele parou.
  terminar: () => {
    pausar(); const min = Math.max(1, Math.round(minutos())), antes = paginaDele(jeito.pompom), d = dele(), { pompom } = jeito, { livro, de } = emLeitura();
    jeito.pompom += minutos(); guardarJeito(); resumo = { min, livro, de, pompom, dele: Math.max(1, d.nome === antes.nome ? d.pagina - antes.pagina : d.pagina), relogio: encerrar() };
    mostrar(); falar(aoTerminar(0));
  },
  // Terminou sem querer, ou resolveu ler mais: o relógio segue de onde parou.
  mais: () => { jeito.pompom = resumo.pompom; guardarJeito(); voltarAo(resumo.relogio); resumo = null; retomar(); mostrar(); falar(quando('volta')); },
  inicio: () => { resumo = null; fala = ''; location.hash = '#/painel'; },
  trocar: () => { $('#quais').innerHTML = lendo().map((l) => `<button type="button" data-acao="leitura" data-faz="escolher" data-id="${esc(l.id)}" aria-pressed="${l.id === livroDaVez().id}">${capa(l)}<span><strong>${esc(l.titulo)}</strong><small>${l.paginas ? `Página ${l.pagina || 0} de ${l.paginas}` : esc(l.autor)}</small></span></button>`).join(''); qual.showModal(); },
  escolher: (d) => { escolhido = d.id; qual.close(); mostrar(); },
  falas: () => trocarJeito('falas', 'Pompom vai comentar a leitura de vez em quando.', 'Pompom vai ler em silêncio. Toque nele se quiser conversar.'),
  acesa: () => trocarJeito('acesa', 'A tela fica acesa enquanto você lê.', 'A tela pode apagar. O tempo continua contando.'),
};
function trocarJeito(k, sim, nao) { jeito[k] = !jeito[k]; guardarJeito(); tela.querySelector(`[data-faz="${k}"]`).setAttribute('aria-checked', jeito[k]); manterAcesa(); avisar(jeito[k] ? sim : nao); }
export const acao = (d) => { FAZ[d.faz](d); manterAcesa(); };
/** Abre a sala já com o livro escolhido. Com uma leitura em andamento, volta para ela. */
export function lerAgora(id) { if (!emLeitura()) { escolhido = id; resumo = null; fala = ''; } location.hash = '#/leitura'; }
/* ---------- a cada segundo ---------- */
// Em outra tela, um aviso pequeno lembra que o tempo está correndo e leva de volta.
function pilula() {
  const p = $('#lendo-ja'), vale = !!emLeitura() && !tela.querySelector('.castelo') && Banco.fase() === 'pronto'; p.hidden = !vale; if (!vale) return;
  p.dataset.estado = fase(); p.querySelector('b').textContent = noRelogio(lidoMs()); p.querySelector('span').textContent = contando() ? livroDaVez()?.titulo || 'Leitura' : 'Em pausa';
}
// Lendo, ele quase sempre lê; de vez em quando mexe uma orelha ou o pé.
const GESTOS = ['ler', 'orelhas', 'ler', 'pes', 'ler', 'curioso', 'ler', 'olhar'];
let gesto = 0;
export function bater() {
  if (semLivro() && tela.querySelector('.castelo')) desenhar();
  pilula(); const t = tela.querySelector('.leitura-tela'); if (!t) return;
  const f = fase(), agora = Date.now();
  if (some && agora > some) falar('');
  if (f === 'lendo') {
    t.querySelector('.tempo').textContent = noRelogio(lidoMs());
    const n = velas(minutos()), d = dele(), linha = t.querySelector('.dele-tambem'); if (linha.textContent !== frase(d)) linha.textContent = frase(d);
    acender();
    const livre = jeito.falas && !document.querySelector('dialog[open]') && (!fala || agora > some - 4000);
    if (livre) {
      const nova = n > velasAntes ? daVela(n) : d.pagina !== deleAntes.pagina || d.nome !== deleAntes.nome ? daHistoria(deleAntes, d) : '';
      if (nova) falar(nova); else if (minutos() > proxima && !fala) falar(soltas());
      if (fala && some > agora + 10000) proxima = minutos() + 6;
      // Com uma vela e uma parte da história ao mesmo tempo, a história espera a vez dela.
      if (n === velasAntes) deleAntes = d; velasAntes = n;
    }
  }
  if (f !== 'pausa' && agora > proximoGesto && !emAto() && !document.hidden) { fazer(f === 'lendo' ? GESTOS[gesto++ % GESTOS.length] : ['curioso', 'orelhas', 'pes', 'olhar'][gesto++ % 4]); proximoGesto = agora + 5200; }
}
setInterval(bater, 250);
// Ao sair da sala, o resultado da última leitura não espera a volta.
addEventListener('hashchange', () => { if (location.hash !== '#/leitura' && !emLeitura()) { resumo = null; fala = ''; } });
document.addEventListener('click', (e) => { const d = tela.querySelector('.chaves details[open]'); if (d && !d.contains(e.target)) d.open = false; });
