// Trazer livros da versão antiga (planilha) ou de uma cópia exportada: ler, mostrar para conferir, gravar e comparar.
import { lerPlanilha } from '../dados/antigo.js';
import { Banco } from '../dados/banco.js';
import { comCapas, conferir, daCopia, daPlanilha, gravar, sobrando } from '../dados/pacote.js';
import { desenhar, rota } from '../navegacao.js';
import { barras, cabeca, capa, indicador } from '../pecas.js';
import { $, anoDe, esc, livros, plural } from '../util.js';

export const Importar = (() => {
  let passo = 'inicio', pacote = null, escolha = null, andamento = '', diferentes = [];
  const mudar = (p) => { passo = p; if (rota() === 'importar') { desenhar(); scrollTo(0, 0); } };
  const ativos = () => [...pacote.livros.values()].filter((l) => !l.excluidoEm);
  const porAno = () => { const m = {}; ativos().filter((l) => l.termino).forEach((l) => { const a = anoDe(l.termino); m[a] = (m[a] || 0) + 1; }); return Object.entries(m).reverse(); };

  const TELAS = {
    inicio: () => `<section class="cartao"><h2>Do site antigo</h2><p class="suave">Use o mesmo usuário e senha do site antigo. A senha não é guardada, e os livros da planilha não mudam.</p>
        <form id="form-importar" class="campos depois" novalidate><label>Usuário<input name="usuario" autocomplete="username" autocapitalize="off" spellcheck="false"></label><label>Senha<input type="password" name="senha" autocomplete="current-password"></label>
          <p class="erro largo" id="erro-importar" role="alert"></p><div class="largo"><button class="botao">Buscar meus livros</button></div></form></section>
      <section class="cartao convite"><div><h2>De uma cópia</h2><p class="suave">Um arquivo baixado em Conta, no botão Exportar meus dados.</p></div><label class="botao claro">Escolher arquivo<input type="file" id="arquivo-copia" accept=".json,application/json" class="oculto"></label></section>`,
    conferir: () => {
      if (pacote.soCapas) {
        const { vazias, trocas, parecidas, sem } = pacote.soCapas, titulo = (l) => `${esc(l.titulo)}${l.autor ? ` <span class="suave">${esc(l.autor)}</span>` : ''}`;
        return `<section class="cartao"><h2>Colocar capas</h2><p>${vazias.length ? `${livros(vazias.length)} sem capa ${vazias.length === 1 ? 'recebe' : 'recebem'} a do arquivo.` : 'Nenhum livro sem capa tem o mesmo título no arquivo.'} Datas, notas, anotações e todo o resto continuam iguais.</p>
          ${trocas.length ? `<label class="marcar"><input type="checkbox" id="trocar-capas">Trocar também ${trocas.length === 1 ? 'a capa do livro que já tem uma' : `as capas de ${trocas.length} livros que já têm uma`}</label>` : ''}</section>
        ${parecidas.length ? `<section class="cartao"><h2>Confira ${parecidas.length === 1 ? 'este' : `estes ${parecidas.length}`}</h2><p class="suave">O título ou o autor não é idêntico. Desmarque os que estiverem errados.</p><ul class="capas-conferir">${parecidas.map((x, i) => `<li><label><input type="checkbox" data-parecida="${i}"${x.marcada ? ' checked' : ''}>${capa({ titulo: x.livro.titulo, capa: x.capa })}<span><strong>${esc(x.livro.titulo)}</strong><span class="suave">No arquivo: ${esc(x.nome)}</span></span></label></li>`).join('')}</ul></section>` : ''}
        ${sem.length ? `<section class="cartao"><h2>${sem.length === 1 ? 'Um livro continua' : `${sem.length} livros continuam`} sem capa</h2><p class="suave">Não ${sem.length === 1 ? 'está' : 'estão'} no arquivo. Dá para buscar a capa em Editar, na página do livro.</p><ul>${sem.map((l) => `<li>${titulo(l)}</li>`).join('')}</ul></section>` : ''}
        <div><p class="erro" id="erro-importar" role="alert"></p><div class="linha"><button class="botao" type="button" data-acao="importar" data-faz="gravar">Colocar capas</button><button class="botao claro" type="button" data-acao="importar" data-faz="voltar">Cancelar</button></div></div>`;
      }
      if (pacote.completar) {
        const ls = ativos(), com = (k) => ls.filter((l) => l[k]).length;
        return `<section class="cartao"><h2>Completar ${livros(ls.length)}</h2><p>Este arquivo só preenche o que está vazio: o total de páginas e as anotações. Datas, notas, capas e o que você já escreveu continuam iguais.</p>
          <p class="suave">Depois de gravar, ${com('anotacoes')} deles terão anotações e ${com('paginas')} terão o total de páginas.</p>${ls.some((l) => !l.inicio) ? `<p>Leituras devolvidas ao histórico de livros que estavam sem datas: ${ls.filter((l) => !l.inicio && l.leituras).map((l) => `<strong>${esc(l.titulo)}</strong>`).join(', ')}.</p>` : ''}<p class="erro" id="erro-importar" role="alert"></p><div class="linha depois"><button class="botao" type="button" data-acao="importar" data-faz="gravar">Completar ${livros(ls.length)}</button><button class="botao claro" type="button" data-acao="importar" data-faz="voltar">Cancelar</button></div></section>`;
      }
      const n = ativos().length, quer = ativos().filter((l) => !l.inicio).length, extras = sobrando(pacote).length, { datas, capas } = pacote.avisos, a = pacote.ajustes;
      return `<section class="cartao resumo" aria-label="O que foi encontrado">${indicador('Livros', n, `${ativos().filter((l) => l.inicio && !l.termino).length} em leitura${quer ? `, ${quer} em Quero ler` : ''}`)}${indicador('Capas enviadas', Object.keys(pacote.capas).length)}${indicador('Metas', a ? Object.keys(a.metas.anos).length : 0, 'anos com meta')}${indicador('Citações', a ? a.citacoes.itens.length : 0)}</section>
      <section class="cartao"><h2>Concluídos por ano</h2>${barras(porAno())}<p class="dica depois">Compare com os totais do site antigo antes de gravar.</p></section>
      ${pacote.fora.length || datas || capas ? `<section class="cartao"><h2>Para saber</h2>${pacote.fora.length ? `<p>${pacote.fora.length === 1 ? 'Um livro não tem data válida e fica' : `${pacote.fora.length} livros não têm data válida e ficam`} de fora. Corrija na planilha e busque de novo:</p><ul>${pacote.fora.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        ${datas ? `<p>${livros(datas)} com início depois do término: o início passa a ser o dia do término, como o site antigo mostra.</p>` : ''}${capas ? `<p>${plural(capas, 'capa não pôde', 'capas não puderam')} ser lida e ${capas === 1 ? 'fica' : 'ficam'} de fora. O livro vem mesmo assim.</p>` : ''}</section>` : ''}
      <section class="cartao"><h2>Gravar no planner</h2>${Banco.guardados().size ? '<p class="suave">Um livro que já foi trazido antes é atualizado, sem repetir. O que você mudou nele por aqui é trocado pelo que está chegando.</p>' : ''}
        <div>${a ? '<label class="marcar"><input type="checkbox" id="com-ajustes" checked>Trazer também metas, listas, citações e aparência, no lugar das atuais</label>' : ''}
        ${extras ? `<label class="marcar"><input type="checkbox" id="tirar-extras">Mandar para os excluídos ${extras === 1 ? 'o livro que está' : `os ${extras} livros que estão`} aqui e não ${extras === 1 ? 'veio' : 'vieram'} agora</label>` : ''}</div>
        <p class="erro" id="erro-importar" role="alert"></p><div class="linha"><button class="botao" type="button" data-acao="importar" data-faz="gravar">Gravar ${livros(n)}</button><button class="botao claro" type="button" data-acao="importar" data-faz="voltar">Cancelar</button></div></section>`;
    },
    gravando: () => `<div class="nada" role="status"><h2 id="andamento">${esc(andamento)}</h2><p class="suave">Não feche a página. Se a internet cair, a gravação continua quando ela voltar.</p></div>`,
    falhou: () => `<section class="cartao" role="alert"><h2>A gravação parou no meio</h2><p>${navigator.onLine ? 'O banco não aceitou uma parte.' : 'A internet caiu.'} O que já foi gravado continua no planner, e tentar de novo completa o resto, sem repetir.</p><div class="linha depois"><button class="botao" type="button" data-acao="importar" data-faz="repetir">Tentar de novo</button></div></section>`,
    pronto: () => `<section class="cartao" role="status"><h2>${diferentes.length ? 'Gravado, mas com diferenças' : 'Tudo no lugar'}</h2>
        <p>${diferentes.length ? `${plural(diferentes.length, 'item não ficou igual', 'itens não ficaram iguais')} ao que veio:` : `Li o banco de novo e comparei cada livro: ${livros(ativos().length)}, com datas, notas e capas iguais ao que veio.`}</p>
        ${diferentes.length ? `<ul>${diferentes.slice(0, 50).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}<div class="linha depois">${diferentes.length ? '<button class="botao" type="button" data-acao="importar" data-faz="repetir">Tentar de novo</button>' : ''}<a class="botao ${diferentes.length ? 'claro' : ''}" href="#/estante">Ver a estante</a></div></section>`,
  };
  const tela = () => `${cabeca('Trazer livros', 'Do site antigo ou de uma cópia')}${TELAS[passo]()}`;

  /* ---------- ações ---------- */
  const erro = (t) => { const e = $('#erro-importar'); if (e) e.textContent = t; };
  async function enviar(f) {
    const b = f.querySelector('button'), usuario = f.usuario.value.trim().toLowerCase(), senha = f.senha.value;
    if (!usuario || !senha) return erro('Informe usuário e senha.');
    erro(''); b.disabled = true; b.textContent = 'Buscando…';
    try { pacote = await daPlanilha(await lerPlanilha(usuario, senha)); mudar('conferir'); } catch (e) { console.error(e); erro(e.message); b.disabled = false; b.textContent = 'Buscar meus livros'; }
  }
  async function abrirArquivo(arq) {
    if (!arq) return;
    try { pacote = await daCopia(await arq.text().catch(() => { throw new Error('Não consegui ler o arquivo. Escolha de novo.'); })); mudar('conferir'); } catch (e) { erro(e.message); }
  }
  async function gravarTudo() {
    const dizer = (t) => { andamento = t; const e = $('#andamento'); if (e) e.textContent = t; };
    // Sem internet, o banco espera a conexão voltar e continua de onde estava.
    dizer('Gravando…'); mudar('gravando');
    try {
      await gravar(pacote, escolha, (n, total) => dizer(`Gravando ${n} de ${total}…`));
      dizer('Conferindo…'); diferentes = await conferir(pacote, escolha); mudar('pronto');
    } catch (e) { console.error(e); mudar('falhou'); }
  }
  function acao({ faz }) {
    if (faz === 'voltar') { pacote = null; mudar('inicio'); }
    else if (faz === 'repetir') gravarTudo();
    else if (faz === 'gravar') {
      if (Banco.temRascunho()) return erro('Há alterações não salvas. Salve ou descarte antes, na barra de baixo.');
      if (!navigator.onLine) return erro('Você está sem internet.');
      if (pacote.soCapas) {
        const { vazias, trocas, parecidas } = pacote.soCapas, escolhidos = [...vazias, ...($('#trocar-capas')?.checked ? trocas : []), ...parecidas.filter((_, i) => $(`[data-parecida="${i}"]`)?.checked)];
        if (!escolhidos.length) return erro('Marque pelo menos um livro.');
        comCapas(pacote, escolhidos);
      }
      escolha = { ajustes: !!$('#com-ajustes')?.checked, tirar: !!$('#tirar-extras')?.checked }; gravarTudo();
    }
  }
  // Voltar a esta tela depois de terminar começa do início.
  const recomecar = () => { if (passo === 'pronto') { passo = 'inicio'; pacote = null; } };
  return { tela, enviar, abrirArquivo, acao, recomecar };
})();
