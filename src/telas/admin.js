// Administração: quem pode entrar, os números de cada um e o que revisar. Os títulos dos livros nunca chegam aqui.
import { Banco } from '../dados/banco.js';
import { Pessoas, REVISAR } from '../dados/pessoas.js';
import { desenhar } from '../navegacao.js';
import { barras, cabeca, ICONES, indicador, vazio } from '../pecas.js';
import { avisar, copiar, decimal, esc, livros, plural } from '../util.js';

export const Admin = (() => {
  const SECOES = { visao: 'Visão geral', pessoas: 'Pessoas', dados: 'Dados' };
  const PAPEIS = { leitor: 'Leitor', admin: 'Administrador' };
  const SITUACOES = { ativo: 'Ativo', convidado: 'Ainda não entrou', suspenso: 'Suspenso' };
  const v = { secao: 'visao', aberto: null };

  const milhar = (n) => n.toLocaleString('pt-BR');
  const diasDesde = (t) => { const d = (x) => new Date(x).setHours(0, 0, 0, 0); return Math.round((d(Date.now()) - d(t)) / 864e5); };
  const ha = (u) => { if (!u.numeros) return u.email === Banco.conta().email ? 'Hoje' : 'Nunca'; const d = diasDesde(u.numeros.visto); return d <= 0 ? 'Hoje' : d === 1 ? 'Ontem' : `Há ${d} dias`; };
  const achar = (email) => Pessoas.lista()?.find((u) => u.email === email);
  const comNumeros = () => Pessoas.lista().filter((u) => u.temPlanner && u.numeros);
  const somar = (f) => comNumeros().reduce((s, u) => s + f(u.numeros), 0);
  const situacao = (u) => (u.situacao === 'ativo' && !u.numeros && u.email !== Banco.conta().email ? 'convidado' : u.situacao);
  const etiqueta = (u) => `<span class="etiqueta estado-${situacao(u)}">${SITUACOES[situacao(u)]}</span>`;
  const avatar = (u, classe = '') => `<i class="avatar ${classe}" aria-hidden="true">${esc(u.nome[0].toUpperCase())}</i>`;
  const botao = (faz, t, id = '', classe = 'claro') => `<button class="botao ${classe}" type="button" data-acao="adm" data-faz="${faz}" data-id="${esc(id)}">${t}</button>`;

  /* ---------- seções ---------- */
  function visao() {
    const todos = Pessoas.lista(), ano = new Date().getFullYear();
    const revisar = somar((n) => Object.keys(REVISAR).filter((k) => !['genero', 'formato'].includes(k)).reduce((s, k) => s + n.revisar[k], 0));
    const avisos = [
      ...todos.filter((u) => situacao(u) === 'convidado').map((u) => [`${u.nome} ainda não entrou`, 'pessoa', u.email, 'Ver pessoa']),
      ...(revisar ? [[plural(revisar, 'informação de livro para revisar', 'informações de livros para revisar'), 'secao', 'dados', 'Ver dados']] : []),
    ];
    const anosCom = [...new Set(comNumeros().flatMap((u) => Object.keys(u.numeros.porAno)))].sort().reverse();
    return `<section class="cartao resumo" aria-label="Resumo">
      ${indicador('Pessoas', todos.length, plural(todos.filter((u) => u.situacao === 'ativo').length, 'liberada', 'liberadas'))}
      ${indicador('Livros guardados', milhar(somar((n) => n.livros)), 'de todos os leitores')}
      ${indicador(`Concluídos em ${ano}`, milhar(somar((n) => n.porAno[ano] || 0)))}
      ${indicador('Em leitura', milhar(somar((n) => n.lendo)))}</section>
    <section class="cartao"><h2>Precisa de atenção</h2>${avisos.length ? `<ul class="lista-adm">${avisos.map(([t, a, id, b]) => `<li><span>${esc(t)}</span><button class="ligacao" type="button" data-acao="adm" data-faz="${a}" data-id="${esc(id)}">${b}</button></li>`).join('')}</ul>` : vazio('Tudo em ordem.')}</section>
    <section class="dois"><div class="cartao"><h2>Livros por leitor</h2>${barras(comNumeros().map((u) => [u.nome, u.numeros.livros]).sort((a, b) => b[1] - a[1]))}</div>
      <div class="cartao"><h2>Concluídos por ano</h2>${barras(anosCom.map((a) => [a, somar((n) => n.porAno[a] || 0)]))}</div></section>
    ${Banco.conta().temPlanner ? '' : '<section class="cartao convite"><div><h2>Seu planner</h2><p class="suave">Quem administra também pode registrar os próprios livros.</p></div><button class="botao" type="button" data-acao="conta" data-faz="ativarPlanner">Ativar meu planner</button></section>'}`;
  }
  const lista = () => `<section class="cartao"><div class="convite"><div><h2>Pessoas</h2><p class="suave">Só entra quem está nesta lista, com a própria conta Google.</p></div>${botao('nova', 'Liberar pessoa', '', '')}</div>
    <ul class="pessoas">${Pessoas.lista().map((u) => `<li><button type="button" data-acao="adm" data-faz="pessoa" data-id="${esc(u.email)}">${avatar(u)}
      <span class="quem"><strong>${esc(u.nome)}</strong><small>${esc(u.email)} · ${PAPEIS[u.papel]}</small></span><span class="quanto">${u.temPlanner && u.numeros ? livros(u.numeros.livros) : '–'}</span><span class="quando">${ha(u)}</span>${etiqueta(u)}${ICONES.direita}</button></li>`).join('')}</ul></section>`;
  function pessoa(u) {
    const n = u.numeros, ano = new Date().getFullYear(), eu = u.email === Banco.conta().email, suspenso = u.situacao === 'suspenso';
    return `<div><button class="ligacao" type="button" data-acao="adm" data-faz="secao" data-id="pessoas">← Todas as pessoas</button></div>
    <section class="cartao convite"><div class="titulo-pessoa">${avatar(u, 'grande')}<div><h2>${esc(u.nome)}</h2><p class="suave">${esc(u.email)} · ${PAPEIS[u.papel]}${eu ? ' · sua conta' : ''}</p></div></div>${etiqueta(u)}</section>
    ${u.temPlanner && n ? `<section class="cartao resumo" aria-label="Números de ${esc(u.nome)}">${indicador('Livros', milhar(n.livros), `${n.lendo} em leitura`)}${indicador(`Concluídos em ${ano}`, n.porAno[ano] || 0)}${indicador('Nota média', n.media ? decimal(n.media) : '–')}${indicador('Último acesso', ha(u))}</section>` : ''}
    <section class="cartao"><h2>Acesso</h2><p class="suave">${eu ? 'Você não pode suspender nem excluir a própria conta.' : suspenso ? 'A pessoa está sem acesso. Os livros continuam guardados.' : n ? 'Suspender tira o acesso na hora. Os livros continuam guardados.' : 'Envie o endereço do site para a pessoa entrar com a conta Google dela.'}</p>
      <div class="linha depois">${n || eu ? '' : botao('copiarLink', 'Copiar endereço do site')}${botao('nome', 'Mudar nome', u.email)}${eu ? '' : botao('suspender', suspenso ? 'Reativar' : 'Suspender', u.email)}</div></section>
    ${eu ? '' : `<section class="cartao convite"><div><h2>Excluir ${esc(u.nome)}</h2><p class="suave">A pessoa perde o acesso e sai desta lista. ${u.temPlanner ? 'Os livros ficam guardados e voltam se você liberar o mesmo e-mail de novo.' : ''}</p></div>${botao('excluir', 'Excluir pessoa', u.email)}</section>`}`;
  }
  function dados() {
    const ls = comNumeros();
    return `<section class="cartao"><h2>Qualidade dos dados</h2>${ls.length ? `<div class="rolar"><table class="conferencia"><thead><tr><th>Para revisar</th>${ls.map((u) => `<th>${esc(u.nome)}</th>`).join('')}</tr></thead>
        <tbody>${Object.entries(REVISAR).map(([k, r]) => `<tr><th scope="row">${r}</th>${ls.map((u) => `<td>${u.numeros.revisar[k] || '–'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : vazio('Nenhum leitor entrou ainda.')}<p class="dica depois">Quem corrige é o dono dos livros, no próprio planner.</p></section>`;
  }

  const TELAS = { visao, pessoas: () => (achar(v.aberto) ? pessoa(achar(v.aberto)) : lista()), dados };
  function tela() {
    Pessoas.ouvir();
    const topo = cabeca('Administração', 'Quem pode entrar e como vão os planners', Banco.conta().temPlanner ? '' : '<button class="botao claro" type="button" data-acao="conta" data-faz="sair">Sair</button>');
    if (Pessoas.falhou()) return `${topo}<section class="cartao convite" role="alert"><p>Não consegui buscar os dados.</p>${botao('tentar', 'Tentar de novo')}</section>`;
    if (!Pessoas.lista()) return `${topo}<div class="nada" role="status"><h2>Buscando os dados…</h2></div>`;
    return `${topo}<div class="abas" role="group" aria-label="Seções da administração">${Object.entries(SECOES).map(([k, t]) => `<button type="button" data-acao="adm" data-faz="secao" data-id="${k}" aria-pressed="${k === v.secao}">${t}</button>`).join('')}</div>${TELAS[v.secao]()}`;
  }

  /* ---------- janelas ---------- */
  const janela = document.createElement('dialog');
  janela.className = 'pequena'; janela.setAttribute('aria-labelledby', 'adm-titulo');
  document.body.append(janela);
  const abrirJanela = (titulo, corpo) => {
    janela.innerHTML = `<div class="janela-topo"><h2 id="adm-titulo">${titulo}</h2><button class="fechar" type="button" data-acao="adm" data-faz="fechar" aria-label="Fechar">×</button></div>${corpo}`;
    if (!janela.open) janela.showModal();
  };
  const formulario = (campos, enviar, email = '') => `<form data-email="${esc(email)}" novalidate><div class="campos uma">${campos}</div><p class="erro" role="alert"></p><div class="janela-pe">${botao('fechar', 'Cancelar')}<button class="botao">${enviar}</button></div></form>`;
  const campoNome = (nome = '') => `<label>Nome<input name="nome" autocomplete="off" maxlength="60" value="${esc(nome)}"></label>`;
  const nova = () => abrirJanela('Liberar pessoa', formulario(`${campoNome()}
      <label>E-mail da conta Google<input name="email" type="email" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="200"></label>
      <div class="alternar situacao" role="radiogroup" aria-label="Papel">${Object.entries(PAPEIS).map(([k, t], i) => `<label><input type="radio" name="papel" value="${k}" ${i ? '' : 'checked'}><span>${t}</span></label>`).join('')}</div>
      <p class="dica">O leitor começa com o planner vazio. O administrador pode liberar e excluir pessoas.</p>`, 'Liberar'));
  const convite = (nome, email) => abrirJanela('Pessoa liberada', `<p>Envie o endereço do site para <strong>${esc(nome)}</strong>. Para entrar, a pessoa toca em Entrar com Google e escolhe <strong>${esc(email)}</strong>.</p>
      <div class="janela-pe">${botao('fechar', 'Concluir')}${botao('copiarLink', 'Copiar endereço', '', '')}</div>`);
  // Sem internet, o Firestore esperaria sem responder; melhor dizer logo.
  const gravar = (f) => (navigator.onLine ? f() : Promise.reject(new Error('sem internet')));
  const motivo = (e) => { console.error(e); return navigator.onLine ? 'O banco não aceitou essa mudança.' : 'Sem internet. Tente de novo quando a conexão voltar.'; };
  janela.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target, atual = f.dataset.email, nome = f.nome.value.trim(), email = f.email?.value.trim().toLowerCase(), erro = f.querySelector('.erro'), b = f.querySelector('button:not([type])');
    const falha = (campo, t) => { erro.textContent = t; f[campo].focus(); };
    if (!nome) return falha('nome', 'Informe o nome.');
    if (!atual && !/^[^@\s/]+@[^@\s/]+\.[^@\s/]+$/.test(email)) return falha('email', 'Confira o e-mail.');
    if (!atual && achar(email)) return falha('email', 'Este e-mail já está na lista.');
    b.disabled = true; erro.textContent = '';
    try {
      await gravar(() => (atual ? Pessoas.mudar(atual, { nome }) : Pessoas.criar(email, nome, f.papel.value)));
      if (atual) { janela.close(); avisar('Nome alterado.'); } else { v.secao = 'pessoas'; v.aberto = null; desenhar(); convite(nome, email); }
    } catch (x) { erro.textContent = motivo(x); b.disabled = false; }
  });

  const mandar = (f, aviso) => gravar(f).then(() => avisar(aviso), (e) => avisar(motivo(e)));
  function acao({ faz, id }) {
    const u = achar(id);
    if (faz === 'secao') { v.secao = id; v.aberto = null; desenhar(); scrollTo(0, 0); }
    else if (faz === 'pessoa') { v.secao = 'pessoas'; v.aberto = id; desenhar(); scrollTo(0, 0); }
    else if (faz === 'tentar') { Pessoas.tentar(); desenhar(); }
    else if (faz === 'nova') nova();
    else if (faz === 'fechar') janela.close();
    else if (faz === 'copiarLink') copiar(location.origin + location.pathname, 'Endereço copiado.');
    else if (faz === 'nome') abrirJanela('Mudar nome', formulario(campoNome(u.nome), 'Salvar', id));
    else if (faz === 'suspender') {
      const suspender = u.situacao !== 'suspenso';
      if (!suspender || confirm(`Suspender ${u.nome}? A pessoa perde o acesso agora, até você reativar.`)) mandar(() => Pessoas.mudar(id, { situacao: suspender ? 'suspenso' : 'ativo' }), suspender ? `${u.nome} está sem acesso.` : `${u.nome} pode entrar de novo.`);
    } else if (faz === 'excluir' && confirm(`Excluir ${u.nome}? A pessoa perde o acesso agora.`)) mandar(() => Pessoas.excluir(id), `${u.nome} não tem mais acesso.`);
  }
  return { tela, acao };
})();
