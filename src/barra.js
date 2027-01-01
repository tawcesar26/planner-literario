// O menu de baixo e o painel Mais, no celular. No computador, o menu fica no topo, e o da conta é uma lista abaixo do avatar.
import { ui } from './dados/estado.js';
import { $ } from './util.js';

const celular = matchMedia('(max-width:960px)'), calmo = matchMedia('(prefers-reduced-motion: reduce)'), conta = $('#menu-conta');
export const fecharConta = () => { if (!conta.open) return null; conta.open = false; return conta; };

// Tocar na aba já aberta sobe a tela. A Estante volta ao ponto em que estava: main.js guarda ao sair dela.
$('.menu').addEventListener('click', (e) => {
  const a = e.target.closest('a'); if (!a || !celular.matches) return;
  if (a.hash === (location.hash || '#/painel')) { e.preventDefault(); scrollTo({ top: 0, behavior: calmo.matches ? 'auto' : 'smooth' }); } else ui.pelaBarra = true;
});

// O painel aberto ocupa um passo do histórico: o Voltar do aparelho só fecha o painel, sem trocar de tela.
const noPasso = () => !!history.state?.mais;
if (noPasso()) history.replaceState(null, ''); // a página foi recarregada com o painel aberto, e ele volta fechado
conta.addEventListener('toggle', () => { if (!conta.open) { if (noPasso()) history.back(); } else if (celular.matches && !noPasso()) history.pushState({ mais: true }, ''); });
addEventListener('popstate', () => { if (!noPasso()) fecharConta(); });
// A tela escolhida fica no lugar desse passo; senão, o Voltar pararia nele sem mostrar nada de novo.
// A marca sai antes da troca: o Safari a levaria para a tela nova, e fechar o painel voltaria dela na mesma hora.
conta.addEventListener('click', (e) => {
  const a = e.target.closest('a'); if (!a || !noPasso()) return;
  e.preventDefault(); if (a.hash !== location.hash) { history.replaceState(null, ''); location.replace(a.hash); }
});

// Puxar o painel para baixo também fecha. Segurar o gesto impede o navegador de recarregar a página.
let de = null;
conta.addEventListener('touchstart', (e) => { const painel = e.target.closest('#menu-conta > div'); de = celular.matches && painel && !painel.scrollTop ? e.touches[0].clientY : null; }, { passive: true });
conta.addEventListener('touchmove', (e) => { if (de !== null && e.cancelable && e.touches[0].clientY > de) e.preventDefault(); }, { passive: false });
conta.addEventListener('touchend', (e) => { if (de !== null && e.changedTouches[0].clientY - de > 50) fecharConta(); de = null; });
