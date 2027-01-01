// Entrada, tela Conta e o menu da conta no topo.
import { logo } from './aparencia.js';
import { Banco } from './dados/banco.js';
import { cabeca, ICONES } from './pecas.js';
import { $, avisar, confirmar, copiar, dataCurta, esc, hojeISO } from './util.js';

export const Conta = (() => {
  const ERROS = {
    'auth/popup-blocked': 'O navegador bloqueou a janela do Google. Permita pop-ups neste site e tente de novo.',
    'auth/network-request-failed': 'Não consegui falar com o Google. Confira a internet e tente de novo.',
    'auth/unauthorized-domain': 'Este endereço ainda não está autorizado no Firebase, em Authentication > Configurações > Domínios autorizados.',
  };
  const DESISTIU = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'];
  const NEGADOS = {
    naoLiberado: ['Falta a sua liberação', 'Peça ao administrador para liberar este e-mail:'],
    suspenso: ['Conta suspensa', 'Fale com o administrador. A conta usada foi:'],
    regras: ['O banco recusou a consulta', 'As regras de permissão ainda não foram publicadas no Firebase. A conta usada foi:'],
  };

  /* ---------- telas ---------- */
  function entrada() {
    const [titulo, sub] = Banco.fase() === 'negado' ? NEGADOS[Banco.motivo()] : ['Entrar', 'Seus livros, em qualquer aparelho.'], negado = Banco.fase() === 'negado';
    return `<section class="cartao entrada"><img class="logo" src="${logo()}" alt="Bookie" width="960" height="319"><h1>${titulo}</h1><p class="suave">${sub}</p>
      ${negado ? `<p class="faixa-previa"><strong>${esc(Banco.negado())}</strong></p>` : ''}
      <p class="erro" id="erro-entrar" role="alert"></p>
      ${negado ? '<button class="botao claro" type="button" data-acao="conta" data-faz="sair">Usar outra conta</button>' : '<button class="botao" type="button" data-acao="conta" data-faz="entrar">Entrar com Google</button>'}</section>`;
  }
  const secao = () => {
    const c = Banco.conta(), lixo = Banco.lixeira();
    return `${cabeca('Conta', 'Seu acesso e seus dados')}
      <section class="cartao"><h2>${esc(c.nome)}</h2><p class="suave">${esc(c.email)}</p><div id="quadro-dados" aria-live="polite">${Banco.resumo()}</div>
        <div class="linha depois"><button class="botao perigo" type="button" data-acao="conta" data-faz="sair">Sair</button></div></section>
      <section class="cartao convite"><div><h2>Usar em outro aparelho</h2><p class="suave">Abra o site no outro aparelho e entre com a mesma conta Google.</p></div><button class="botao claro" type="button" data-acao="conta" data-faz="copiarLink">Copiar link</button></section>
      <section class="cartao convite"><div><h2>Cópia dos seus dados</h2><p class="suave">Baixa um arquivo com os livros, as capas enviadas, o perfil, as metas, as listas, as citações, o tempo de leitura e a aparência.</p></div><button class="botao claro" type="button" data-acao="conta" data-faz="exportar">Exportar meus dados</button></section>
      <section class="cartao convite"><div><h2>Trazer livros</h2><p class="suave">Do site antigo ou de um arquivo exportado.</p></div><a class="botao claro" href="#/importar">Trazer livros</a></section>
      ${lixo.length ? `<section class="cartao"><h2>Livros excluídos</h2><ul class="lista-adm">${lixo.map((l) => `<li><span><strong>${esc(l.titulo)}</strong>${l.autor ? ` · ${esc(l.autor)}` : ''}${l.termino ? ` · ${dataCurta(l.termino)}/${l.termino.slice(0, 4)}` : ''}</span><span><button class="ligacao" type="button" data-acao="conta" data-faz="restaurar" data-id="${esc(l.id)}" aria-label="Restaurar ${esc(l.titulo)}">Restaurar</button> <button class="ligacao" type="button" data-acao="conta" data-faz="apagar" data-id="${esc(l.id)}" aria-label="Apagar ${esc(l.titulo)} de vez">Apagar de vez</button></span></li>`).join('')}</ul></section>` : ''}`;
  };

  // Só redesenha quando muda, para uma novidade de outro aparelho não fechar o menu aberto.
  let menuAtual = '';
  const ir = (tela, nome, soCelular) => `<a ${soCelular ? 'class="so-celular" ' : ''}href="#/${tela}">${ICONES[tela]}${nome}</a>`;
  function menu() {
    const c = Banco.conta(), m = $('#menu-conta');
    m.hidden = !c;
    const avatar = c && `<i class="avatar" aria-hidden="true">${esc(c.nome[0].toUpperCase())}</i>`;
    const html = c ? `<summary>${avatar}<span>Mais</span></summary>
      <div><span class="puxador"></span><p>${avatar}<strong>${esc(c.nome)}</strong><small>${esc(c.email)}</small></p>${c.temPlanner ? ir('leitura', 'Leitura', true) + ir('listas', 'Listas', true) + ir('conquistas', 'Conquistas', true) + ir('metas', 'Metas') + ir('personalizar', 'Personalizar') + ir('conta', 'Conta') : ''}${c.temPlanner && c.papel === 'admin' ? ir('admin', 'Administração') : ''}
        <button type="button" data-acao="conta" data-faz="sair">Sair</button></div>` : '';
    if (html !== menuAtual) m.innerHTML = menuAtual = html;
  }

  /* ---------- ações ---------- */
  async function entrar() {
    const erro = $('#erro-entrar'), b = $('[data-faz="entrar"]');
    erro.textContent = ''; b.disabled = true;
    try { await Banco.entrar(); } catch (e) {
      if (!DESISTIU.includes(e.code)) { console.error(e); erro.textContent = ERROS[e.code] || 'Não deu certo. Tente de novo.'; }
      b.disabled = false;
    }
  }
  async function exportar() {
    const b = $('[data-faz="exportar"]'); b.disabled = true;
    try {
      const url = URL.createObjectURL(new Blob([JSON.stringify(await Banco.exportar(), null, 2)], { type: 'application/json' }));
      Object.assign(document.createElement('a'), { href: url, download: `bookie-${hojeISO()}.json` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 60000); avisar('Cópia baixada.');
    } catch (e) { console.error(e); avisar('Não consegui juntar os dados. Tente de novo.'); }
    b.disabled = false;
  }
  function acao({ faz, id }) {
    if (faz === 'entrar') entrar();
    else if (faz === 'sair') Banco.sair();
    else if (faz === 'copiarLink') copiar(location.origin + location.pathname, 'Link copiado.');
    else if (faz === 'exportar') exportar();
    else if (faz === 'ativarPlanner') Banco.ativarPlanner().catch((e) => { console.error(e); avisar('Não consegui ativar. Tente de novo.'); });
    else if (faz === 'restaurar') { Banco.restaurarLivro(id); avisar('Livro de volta à estante.'); }
    else if (faz === 'apagar') confirmar('Apagar este livro de vez?', 'Não dá para desfazer.', 'Apagar').then((sim) => { if (sim) Banco.apagarLivro(id); });
  }
  return { entrada, secao, menu, acao };
})();
