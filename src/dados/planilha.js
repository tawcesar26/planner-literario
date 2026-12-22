// Ligação com a planilha do Google Drive. O acesso de cada conta fica só neste navegador.
import { CANTOS, CORES, corValida, FONTES, TEMAS } from '../aparencia.js';
import { BLOCOS } from '../blocos.js';
import { estado, ui } from './estado.js';
import { desenhar } from '../navegacao.js';
import { $, avisar, esc, plural } from '../util.js';

export const Planilha = (() => {
  const GUARDADO = 'planner-conexao';
  const SITUACOES = {
    salvo: 'Salvo', pendente: 'Alterações não salvas', salvando: 'Salvando…', atualizando: 'Atualizando…', internet: 'Sem internet',
    contato: 'Sem contato com a planilha', chave: 'Entre na sua conta', acesso: 'Entre de novo', suspenso: 'Conta suspensa', permissao: 'Sem permissão', planilha: 'Não foi possível salvar',
  };
  const CODIGOS = ['chave', 'acesso', 'suspenso', 'permissao', 'senha', 'bloqueado', 'convite'];
  // Aparência inicial, para uma conta não herdar as escolhas de outra no mesmo navegador.
  const PADRAO = structuredClone(estado.config);
  let conexao = null, fila = [], enviando = false, ultima = null, lidoEm = 0, situacao = 'salvo', detalhe = '', endereco = '', ignorados = 0, mudancas = 0, filaGuardada = true;
  try { conexao = JSON.parse(localStorage.getItem(GUARDADO)); } catch { /* sem conexão guardada */ }

  /* ---------- cópia no navegador ---------- */
  const banco = (modo, usar) => new Promise((ok, falhou) => {
    const p = indexedDB.open('planner', 1);
    p.onupgradeneeded = () => p.result.createObjectStore('dados');
    p.onerror = () => falhou(p.error);
    p.onsuccess = () => {
      const t = p.result.transaction('dados', modo), r = usar(t.objectStore('dados'));
      t.oncomplete = () => { p.result.close(); ok(r?.result); };
      t.onerror = t.onabort = () => { p.result.close(); falhou(t.error); };
    };
  });
  const guardar = (k, v) => banco('readwrite', (d) => d.put(v, k)).then(() => true, () => false);
  const buscarCopia = (k) => banco('readonly', (d) => d.get(k)).catch(() => undefined);
  const guardarFila = async () => { filaGuardada = await guardar('fila', fila); };
  // A cópia guarda só o que já foi salvo; o rascunho de Personalizar fica fora.
  const guardarCopia = () => guardar('copia', { livros: estado.livros, ...ultima, lidoEm, endereco, dono: conexao.usuario || '' });

  /* ---------- conversa com o script ---------- */
  async function chamar(pedido, c = conexao) {
    let r;
    try {
      // Texto simples evita a verificação prévia do navegador, que o Apps Script não responde.
      r = await fetch(c.url, { method: 'POST', body: JSON.stringify({ ...pedido, ...(c.acesso ? { acesso: c.acesso } : c.chave && { chave: c.chave }) }), credentials: 'omit', signal: AbortSignal.timeout(45000) });
      r = await r.json();
    } catch { throw { tipo: navigator.onLine ? 'contato' : 'internet' }; }
    if (!r.ok) throw CODIGOS.includes(r.erro) ? { tipo: r.erro } : { tipo: 'planilha', detalhe: r.erro };
    return r;
  }

  /* ---------- estado do site <-> planilha ---------- */
  function partes() {
    const c = estado.config, atual = c.mascotes.find((m) => m[1] === c.mascote), proprio = c.mascotes.find((m) => m[0] === 'Meu mascote');
    return {
      config: { nome: c.nome, mascote: atual[0], mascoteImagem: proprio ? proprio[1] : '', fala: c.fala, tema: c.tema, cores: Object.keys(CORES).filter((k) => c.cores[k]).map((k) => `${k}:${c.cores[k]}`).join(','), fonte: c.fonte, cantos: c.cantos, coresMeses: c.coresMeses.join(','), semMeta: [...c.semMeta].sort().join(','), home: JSON.stringify(c.home.some(([b]) => b === 'pessoa') ? c.home : [...c.home, ['pessoa', 'oculta']]) },
      metas: { ...c.metas }, citacoes: estado.citacoes.map((q) => ({ ...q })), listas: { generos: [...c.generos], formatos: [...c.formatos] },
    };
  }
  function diferenca(agora) {
    if (!ultima) return null;
    const d = {}, config = Object.fromEntries(Object.entries(agora.config).filter(([k, v]) => v !== ultima.config[k]));
    if (Object.keys(config).length) d.config = config;
    ['metas', 'citacoes', 'listas'].forEach((p) => { if (JSON.stringify(agora[p]) !== JSON.stringify(ultima[p])) d[p] = agora[p]; });
    return Object.keys(d).length ? d : null;
  }
  // A planilha pode ser editada à mão, então tudo é conferido antes de entrar no site.
  function aplicar(d) {
    const c = estado.config, g = d.config || {}, data = /^\d{4}-\d{2}-\d{2}$/, imagem = (s) => (/^(data:image\/|https:\/\/)/.test(s) ? s : '');
    const lista = d.livros.map((l) => {
      const termino = data.test(l.termino) ? l.termino : '', inicio = data.test(l.inicio) ? l.inicio : termino;
      return { ...l, inicio: termino && inicio > termino ? termino : inicio, termino, nota: Math.min(5, Math.max(0, Math.round(l.nota * 2) / 2 || 0)), capa: imagem(l.capa) };
    });
    estado.livros = lista.filter((l) => l.inicio); ignorados = lista.length - estado.livros.length;
    estado.citacoes = d.citacoes; c.metas = d.metas;
    if (d.listas.generos.length) c.generos = d.listas.generos;
    if (d.listas.formatos.length) c.formatos = d.listas.formatos;
    c.nome = g.nome || 'Planner Literário'; c.fala = g.fala || '';
    if (Object.hasOwn(TEMAS, g.tema)) c.tema = g.tema;
    c.cores = Object.fromEntries(String(g.cores ?? '').split(',').map((x) => x.trim().split(':')).filter(([k, v]) => Object.hasOwn(CORES, k) && corValida(v)));
    if (Object.hasOwn(FONTES, g.fonte)) c.fonte = g.fonte;
    if (Object.hasOwn(CANTOS, g.cantos)) c.cantos = g.cantos;
    const cores = (g.coresMeses ?? '').split(',');
    if (cores.length === 12) c.coresMeses = cores;
    c.semMeta = [...new Set(String(g.semMeta ?? '').split(',').map(Number))].filter((a) => a > 0 && !c.metas[a]);
    c.mascotes = c.mascotes.filter((m) => m[0] !== 'Meu mascote');
    if (imagem(g.mascoteImagem || '')) c.mascotes.push(['Meu mascote', g.mascoteImagem]);
    c.mascote = (c.mascotes.find((m) => m[0] === g.mascote) || c.mascotes[0])[1];
    try {
      const h = JSON.parse(g.home), vistos = new Set();
      // Páginas arrumadas antes de o card existir passam a mostrá-lo; quem o ocultou tem a marca 'oculta'.
      if (!h.some(([b]) => b === 'pessoa')) h.unshift(['pessoa', 'inteira']);
      c.home = h.filter(([b, w]) => Object.hasOwn(BLOCOS, b) && ['meia', 'inteira'].includes(w) && !vistos.has(b) && vistos.add(b));
    } catch { /* mantém a arrumação atual */ }
    ultima = partes();
  }

  /* ---------- gravação ---------- */
  const rascunho = () => (conexao && ultima ? diferenca(partes()) : null);
  function situar(s, d = '') {
    if (s === 'salvo' && rascunho()) s = 'pendente';
    situacao = s; detalhe = d;
    const b = $('#situacao'), erro = !['salvo', 'pendente', 'salvando', 'atualizando'].includes(s);
    b.hidden = !conexao || conexao.papel === 'admin'; b.dataset.estado = erro ? 'erro' : s;
    b.innerHTML = `<i></i><span>${SITUACOES[s]}</span>`;
    b.setAttribute('aria-label', `Planilha: ${SITUACOES[s]}`);
    const quadro = $('#quadro-planilha'); if (quadro) quadro.innerHTML = resumo();
  }
  async function enviar() {
    if (enviando || !conexao) return;
    enviando = true;
    try {
      while (fila.length) {
        situar('salvando');
        await chamar(fila[0]);
        const feito = fila.shift(); await guardarFila();
        if (feito.acao === 'salvarConfig') avisar('Alterações salvas na planilha.');
      }
      situar('salvo');
    } catch (e) { situar(e.tipo || 'contato', e.detalhe); } finally { enviando = false; }
  }
  async function enfileirar(pedido) {
    mudancas++; fila.push(pedido);
    await Promise.all([guardarFila(), guardarCopia()]);
    enviar();
  }
  // Personalizar, metas e listas só vão para a planilha pelo botão Salvar.
  function salvar() {
    const d = rascunho();
    if (d) { ultima = partes(); enfileirar({ acao: 'salvarConfig', partes: d }); }
    observar();
  }
  function descartar() {
    if (!rascunho() || !confirm('Descartar as alterações que não foram salvas?')) return observar();
    const antes = structuredClone(ultima), fora = ignorados;
    aplicar({ livros: estado.livros, ...antes });
    estado.config.generos = antes.listas.generos; estado.config.formatos = antes.listas.formatos;
    ultima = partes(); ignorados = fora;
    desenhar(); avisar('Alterações descartadas.');
  }
  function observar() {
    $('#barra-salvar').hidden = !rascunho();
    if (conexao && ['salvo', 'pendente'].includes(situacao)) situar('salvo');
  }
  // Traz as novidades da planilha sem perder o que ainda não foi salvo na tela.
  function mesclar(d) {
    const r = rascunho();
    aplicar(d);
    if (!r) return;
    const base = ultima, fora = ignorados;
    aplicar({ livros: estado.livros, ...structuredClone(base), ...r, config: { ...base.config, ...r.config } });
    if (r.listas) { estado.config.generos = r.listas.generos; estado.config.formatos = r.listas.formatos; }
    ultima = base; ignorados = fora;
  }
  async function atualizar() {
    if (!conexao || conexao.papel === 'admin') return;
    const c = conexao;
    await enviar();
    // Com algo por enviar, ler agora apagaria da tela o que ainda não foi salvo.
    if (fila.length || enviando) return;
    const marca = mudancas;
    situar('atualizando');
    try {
      const d = await chamar({ acao: 'ler' });
      if (c !== conexao) return;
      if (marca === mudancas) {
        const antes = !ui.carregando && JSON.stringify([estado.livros, partes()]); // vindo da espera, sempre desenha
        mesclar(d); lidoEm = Date.now(); endereco = d.endereco; ui.carregando = false; guardarCopia();
        if (antes !== JSON.stringify([estado.livros, partes()])) desenhar();
      }
      if (!fila.length) situar('salvo');
    } catch (e) { if (c !== conexao) return; situar(e.tipo || 'contato', e.detalhe); if (ui.carregando) desenhar(); }
  }

  /* ---------- conexão ---------- */
  const limpar = () => banco('readwrite', (d) => d.clear()).catch(() => {});
  // Passa a usar a conta que acabou de entrar. Na mesma conta, o que ainda não foi enviado é mantido.
  async function assumir(nova, principal) {
    const mesma = conexao && conexao.url === nova.url && (conexao.usuario ? conexao.usuario === nova.usuario : principal);
    if (!mesma && (fila.length || rascunho()) && !confirm('Há mudanças da conta anterior que não foram salvas e serão perdidas. Entrar mesmo assim?')) return false;
    while (enviando) await new Promise((r) => setTimeout(r, 100));
    conexao = nova; localStorage.setItem(GUARDADO, JSON.stringify(nova));
    if (!mesma) {
      fila = []; ultima = null; lidoEm = 0; endereco = ''; ignorados = 0; mudancas++;
      Object.assign(estado, { livros: [], citacoes: [], config: structuredClone(PADRAO) });
      ui.carregando = nova.papel !== 'admin';
      await limpar();
    }
    atualizar();
    return true;
  }
  async function desconectar() {
    const n = fila.length + (rascunho() ? 1 : 0);
    if (!confirm(n ? 'Há mudanças que ainda não foram salvas na planilha e serão perdidas. Sair mesmo assim?' : 'Sair neste aparelho? Seus livros continuam na planilha.')) return;
    avisar('Saindo…');
    if (conexao.acesso) await chamar({ acao: 'sair' }).catch(() => {});
    localStorage.removeItem(GUARDADO); localStorage.removeItem('bookie-aparencia'); fila = []; ultima = null; await limpar();
    location.hash = '#/entrar'; location.reload();
  }
  // Prepara a cópia guardada; a página só aparece depois das novidades (ver a abertura em app.js).
  async function abrir() {
    if (!conexao || conexao.papel === 'admin') return;
    const [copia, pendentes] = await Promise.all([buscarCopia('copia'), buscarCopia('fila')]);
    fila = pendentes || [];
    if (copia && (copia.dono || '') === (conexao.usuario || '')) { aplicar(copia); lidoEm = copia.lidoEm; endereco = copia.endereco; } else ui.carregando = true;
  }

  /* ---------- telas ---------- */
  const resumo = () => {
    const erro = $('#situacao').dataset.estado === 'erro';
    return `<p class="situacao-linha"><strong>${SITUACOES[situacao]}</strong>${lidoEm ? ` · atualizado em ${new Date(lidoEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}` : ''}</p>
      ${detalhe ? `<p class="suave">${esc(detalhe)}</p>` : ''}
      ${fila.length ? `<p class="suave">${plural(fila.length, 'mudança guardada', 'mudanças guardadas')} neste aparelho, esperando para ir à planilha.</p>` : ''}
      ${erro && ['chave', 'acesso'].includes(situacao) ? '<p class="suave">Este aparelho precisa entrar de novo. O que está guardado aqui não se perde.</p><p class="depois"><a class="botao" href="#/entrar">Entrar</a></p>' : ''}
      ${ignorados ? `<p class="suave">${plural(ignorados, 'livro está', 'livros estão')} sem data válida na planilha e por isso não ${ignorados === 1 ? 'aparece' : 'aparecem'} aqui.</p>` : ''}`;
  };
  const quadro = (titulo, sub = '') => `<section class="cartao"><h2>${titulo}</h2>${sub ? `<p class="suave">${sub}</p>` : ''}<div id="quadro-planilha" aria-live="polite">${resumo()}</div>
      <div class="linha depois"><button class="botao" type="button" data-acao="atualizar">Atualizar agora</button>${/^https:\/\/docs\.google\.com\//.test(endereco) ? `<a class="botao claro" href="${esc(endereco)}" target="_blank" rel="noopener">Abrir planilha</a>` : ''}<button class="botao perigo" type="button" data-acao="conta" data-faz="sair">Sair</button></div></section>`;

  addEventListener('online', atualizar);
  // Mostra a barra já ao digitar, antes de sair do campo.
  document.addEventListener('input', (e) => { if (conexao && ultima && e.target.matches('[data-meta], [data-config], [data-mes], [data-cor]')) $('#barra-salvar').hidden = false; });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && (Date.now() - lidoEm > 60000 || fila.length)) atualizar();
  });
  // Se outra aba entrar em outra conta, esta recarrega para não misturar os dados.
  addEventListener('storage', (e) => { if (e.key === GUARDADO || e.key === null) location.reload(); });
  addEventListener('beforeunload', (e) => { if (rascunho() || (fila.length && !filaGuardada)) e.preventDefault(); });

  return {
    abrir, atualizar, desconectar, assumir, quadro, pedir: chamar, conta: () => conexao,
    salvarLivro: (l) => conexao && enfileirar({ acao: 'salvarLivro', livro: { ...l } }),
    excluirLivro: (id) => conexao && enfileirar({ acao: 'excluirLivro', id }),
    // observar roda a cada mudança de tela e mostra a barra se houver algo por salvar.
    observar, salvar, descartar,
  };
})();
