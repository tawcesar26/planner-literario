// Administração: usuários, atividade e saúde dos dados. O script só manda números, nunca os títulos dos livros.
import { Conta } from '../conta.js';
import { Planilha } from '../dados/planilha.js';
import { desenhar } from '../navegacao.js';
import { barras, cabeca, ICONES, indicador, vazio } from '../pecas.js';
import { $, avisar, dataCurta, decimal, esc, livros, plural, semAcento } from '../util.js';

export const Admin = (() => {
  const SECOES_ADM = { visao: 'Visão geral', usuarios: 'Usuários', atividade: 'Atividade', dados: 'Dados' };
  const PAPEIS = { leitor: 'Leitor', admin: 'Administrador' };
  const SITUACOES = { ativo: 'Ativo', convidado: 'Sem senha ainda', suspenso: 'Suspenso' };
  const TIPOS = { todos: 'Tudo', acesso: 'Acessos', livro: 'Livros', config: 'Ajustes', sistema: 'Sistema', alerta: 'Alertas' };
  const REVISAR = { data: 'Sem data válida', autor: 'Sem autor', nota: 'Concluídos sem nota', repetido: 'Mesmo livro e mesma data de início', futuro: 'Com data no futuro', parado: 'Em leitura há mais de 60 dias', genero: 'Sem gênero', formato: 'Sem formato' };
  const LIMITE_CELULAS = 10000000;
  const v = { secao: 'visao', aberto: null, tipo: 'todos', dados: null, erro: '', buscando: false, lidoEm: 0 };

  const milhar = (n) => n.toLocaleString('pt-BR');
  const diasDesde = (t) => { const d = (x) => new Date(x).setHours(0, 0, 0, 0); return Math.round((d(Date.now()) - d(t)) / 864e5); };
  const ha = (t) => { if (!t) return 'Nunca'; const d = diasDesde(t); return d <= 0 ? 'Hoje' : d === 1 ? 'Ontem' : `Há ${d} dias`; };
  const hora = (t) => new Date(t).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  const achar = (id) => v.dados.usuarios.find((u) => u.id === id);
  const leitores = () => v.dados.usuarios.filter((u) => u.papel === 'leitor');
  const comNumeros = () => leitores().filter((u) => !u.numeros.erro);
  const somar = (f) => comNumeros().reduce((s, u) => s + f(u.numeros), 0);
  const etiqueta = (u) => `<span class="etiqueta estado-${u.situacao}">${SITUACOES[u.situacao]}</span>`;
  const botao = (faz, t, id = '', classe = 'claro') => `<button class="botao ${classe}" type="button" data-acao="adm" data-faz="${faz}" data-id="${esc(id)}">${t}</button>`;

  /* ---------- dados ---------- */
  async function carregar() {
    if (v.buscando) return;
    v.buscando = true; v.erro = '';
    try { v.dados = await Planilha.pedir({ acao: 'admResumo' }); v.lidoEm = Date.now(); } catch (e) { v.erro = Conta.texto(e); v.sair = e?.tipo === 'acesso'; }
    v.buscando = false; desenhar();
  }
  // Envia uma mudança e busca os números de novo.
  async function mandar(pedido, aviso) {
    try { const r = await Planilha.pedir(pedido); await carregar(); if (aviso) avisar(aviso); return r; } catch (e) { avisar(Conta.texto(e)); return null; }
  }

  /* ---------- seções ---------- */
  function visao() {
    const { usuarios, atividade, copias } = v.dados, ano = new Date().getFullYear();
    const alertas = atividade.filter((a) => a.tipo === 'alerta' && diasDesde(a.quando) <= 7).length;
    const importantes = Object.keys(REVISAR).filter((k) => !['genero', 'formato'].includes(k)), revisar = somar((n) => importantes.reduce((s, k) => s + n.revisar[k], 0));
    const avisos = [
      ...usuarios.filter((u) => u.situacao === 'convidado').map((u) => [`${u.nome} ainda não criou a senha${u.convite ? '' : ', e o convite venceu'}`, 'usuario', u.id, 'Ver usuário']),
      ...leitores().filter((u) => u.numeros.erro).map((u) => [`Não consegui ler os livros de ${u.nome}: ${u.numeros.erro}`, 'usuario', u.id, 'Ver usuário']),
      ...(alertas ? [[plural(alertas, 'alerta nesta semana', 'alertas nesta semana'), 'alertas', '', 'Ver alertas']] : []),
      ...(revisar ? [[plural(revisar, 'informação de livro para revisar', 'informações de livros para revisar'), 'secao', 'dados', 'Ver dados']] : []),
    ];
    const anosCom = [...new Set(comNumeros().flatMap((u) => Object.keys(u.numeros.porAno)))].sort().reverse();
    return `<section class="cartao resumo" aria-label="Resumo do sistema">
      ${indicador('Usuários', usuarios.length, plural(usuarios.filter((u) => u.situacao === 'ativo').length, 'ativo', 'ativos'))}
      ${indicador('Livros guardados', milhar(somar((n) => n.livros)), 'de todos os leitores')}
      ${indicador(`Concluídos em ${ano}`, milhar(somar((n) => n.porAno[ano] || 0)))}
      ${indicador('Última cópia de segurança', copias.length ? dataCurta(copias[0]) : 'Nenhuma', copias.length ? 'automática, toda semana' : 'a primeira sai na próxima gravação')}</section>
    <section class="cartao"><h2>Precisa de atenção</h2>${avisos.length ? `<ul class="lista-adm">${avisos.map(([t, a, id, b]) => `<li><span>${esc(t)}</span><button class="ligacao" type="button" data-acao="adm" data-faz="${a}" data-id="${esc(id)}">${b}</button></li>`).join('')}</ul>` : vazio('Tudo em ordem.')}</section>
    <section class="dois"><div class="cartao"><h2>Livros por leitor</h2>${barras(comNumeros().map((u) => [u.nome, u.numeros.livros]).sort((a, b) => b[1] - a[1]))}</div>
      <div class="cartao"><h2>Concluídos por ano</h2>${barras(anosCom.map((a) => [a, somar((n) => n.porAno[a] || 0)]))}</div></section>`;
  }

  const lista = () => `<section class="cartao"><div class="convite"><div><h2>Usuários</h2><p class="suave">Cada leitor tem os próprios livros, metas, cores e mascote.</p></div>${botao('novo', 'Novo usuário', '', '')}</div>
    <ul class="pessoas">${v.dados.usuarios.map((u) => `<li><button type="button" data-acao="adm" data-faz="usuario" data-id="${esc(u.id)}"><i class="avatar" aria-hidden="true">${esc(u.nome[0].toUpperCase())}</i>
      <span class="quem"><strong>${esc(u.nome)}</strong><small>${esc(u.id)} · ${PAPEIS[u.papel]}</small></span><span class="quanto">${u.numeros && !u.numeros.erro ? livros(u.numeros.livros) : '–'}</span><span class="quando">${ha(u.visto)}</span>${etiqueta(u)}${ICONES.direita}</button></li>`).join('')}</ul></section>`;

  function pessoa(u) {
    const n = u.numeros, ano = new Date().getFullYear(), eu = u.id === Planilha.conta().usuario, suspenso = u.situacao === 'suspenso';
    return `<div><button class="ligacao" type="button" data-acao="adm" data-faz="secao" data-id="usuarios">← Todos os usuários</button></div>
    <section class="cartao convite"><div class="titulo-pessoa"><i class="avatar grande" aria-hidden="true">${esc(u.nome[0].toUpperCase())}</i><div><h2>${esc(u.nome)}</h2><p class="suave">${esc(u.id)} · ${PAPEIS[u.papel]}${eu ? ' · sua conta' : ''}</p></div></div>${etiqueta(u)}</section>
    ${n?.erro ? `<section class="cartao"><h2>Livros</h2><p>${esc(n.erro)}</p></section>` : n ? `<section class="cartao resumo" aria-label="Números de ${esc(u.nome)}">${indicador('Livros', milhar(n.livros), `${n.lendo} em leitura`)}${indicador(`Concluídos em ${ano}`, n.porAno[ano] || 0)}${indicador('Nota média', n.media ? decimal(n.media) : '–')}${indicador('Último acesso', ha(u.visto))}</section>` : ''}
    <section class="dois"><div class="cartao"><h2>Aparelhos conectados</h2>${u.aparelhos.length ? `<ul class="lista-adm">${u.aparelhos.map((a) => `<li><span>${esc(a.nome)}</span><span class="suave">${ha(a.visto)}</span></li>`).join('')}</ul><div class="depois">${botao('sairDe', eu ? 'Desconectar os outros' : 'Desconectar todos', u.id)}</div>` : vazio('Nenhum aparelho conectado.')}</div>
      <div class="cartao"><h2>Acesso</h2><p class="suave">${eu ? 'Troque a sua senha por aqui.' : 'Quem esquece a senha recebe um convite novo e cria outra. Você nunca vê a senha.'}</p><div class="linha depois">${eu ? botao('senha', 'Trocar senha') : botao('convite', 'Gerar convite', u.id) + botao('suspender', suspenso ? 'Reativar' : 'Suspender', u.id)}</div></div></section>
    ${eu || u.principal ? '' : `<section class="cartao convite"><div><h2>Excluir ${esc(u.nome)}</h2><p class="suave">A pessoa perde o acesso. ${u.papel === 'leitor' ? 'Os livros ficam em abas ocultas da planilha.' : ''}</p></div>${botao('excluir', 'Excluir usuário', u.id)}</section>`}`;
  }

  function atividade() {
    const itens = v.dados.atividade.filter((a) => v.tipo === 'todos' || a.tipo === v.tipo), nome = (id) => (id === 'sistema' ? 'Sistema' : achar(id)?.nome || id);
    return `<section class="cartao"><div class="convite"><div><h2>Atividade</h2><p class="suave">As 200 mais recentes, sem o título dos livros.</p></div>
      <select class="ano" id="tipo-atividade" aria-label="Tipo de atividade">${Object.entries(TIPOS).map(([k, t]) => `<option value="${k}" ${k === v.tipo ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <ul class="lista-adm depois">${itens.map((a) => `<li><span><strong>${esc(nome(a.usuario))}</strong> · ${esc(a.texto)}</span><span class="suave">${hora(a.quando)}</span></li>`).join('') || '<li class="suave">Nada deste tipo.</li>'}</ul></section>`;
  }

  function dados() {
    const ls = comNumeros(), { celulas, copias } = v.dados, parte = (celulas / LIMITE_CELULAS) * 100;
    return `<section class="cartao"><h2>Qualidade dos dados</h2>${ls.length ? `<div class="rolar"><table class="conferencia"><thead><tr><th>Para revisar</th>${ls.map((u) => `<th>${esc(u.nome)}</th>`).join('')}</tr></thead>
        <tbody>${Object.entries(REVISAR).map(([k, r]) => `<tr><th scope="row">${r}</th>${ls.map((u) => `<td>${u.numeros.revisar[k] || '–'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : vazio('Nenhum leitor ainda.')}<p class="dica depois">Quem corrige é o dono dos livros, no próprio planner.</p></section>
    <section class="dois"><div class="cartao metas espaco"><h2>Espaço na planilha</h2><p class="numero"><strong>${decimal(parte)}%</strong> em uso</p><div class="progresso"><b style="width:${Math.max(0.6, parte)}%"></b></div><p class="suave">${milhar(celulas)} de 10 milhões de células, o limite do Google.</p></div>
      <div class="cartao"><h2>Cópias de segurança</h2><p class="suave">Copia os livros de todos, toda semana, e guarda as duas mais recentes em abas ocultas da planilha.</p>
        ${copias.length ? `<ul class="lista-adm depois">${copias.map((c) => `<li><span>${dataCurta(c)}/${c.slice(0, 4)}</span></li>`).join('')}</ul>` : ''}<div class="depois">${botao('copia', 'Fazer cópia agora')}</div></div></section>`;
  }

  const TELAS = { visao, usuarios: () => (achar(v.aberto) ? pessoa(achar(v.aberto)) : lista()), atividade, dados };
  function tela() {
    if (!v.dados && !v.erro) carregar();
    const topo = cabeca('Administração', v.dados ? `Atualizado às ${new Date(v.lidoEm).toLocaleTimeString('pt-BR', { timeStyle: 'short' })}` : 'Usuários, atividade e saúde dos dados', `${botao('atualizar', 'Atualizar')}<button class="botao claro" type="button" data-acao="conta" data-faz="sair">Sair</button>`);
    const erro = v.erro ? `<section class="cartao convite" role="alert"><p>${esc(v.erro)}</p>${v.sair ? '<a class="botao" href="#/entrar">Entrar</a>' : ''}</section>` : '';
    if (!v.dados) return topo + (erro || '<div class="nada" role="status"><h2>Buscando os dados…</h2></div>');
    return `${topo}${erro}<div class="abas" role="group" aria-label="Seções da administração">${Object.entries(SECOES_ADM).map(([k, t]) => `<button type="button" data-acao="adm" data-faz="secao" data-id="${k}" aria-pressed="${k === v.secao}">${t}</button>`).join('')}</div>${TELAS[v.secao]()}`;
  }

  /* ---------- janelas ---------- */
  const janelaAdm = document.createElement('dialog');
  janelaAdm.className = 'pequena'; janelaAdm.setAttribute('aria-labelledby', 'adm-titulo');
  document.body.append(janelaAdm);
  const abrirJanela = (titulo, corpo) => {
    janelaAdm.innerHTML = `<div class="janela-topo"><h2 id="adm-titulo">${titulo}</h2><button class="fechar" type="button" data-acao="adm" data-faz="fechar" aria-label="Fechar">×</button></div>${corpo}`;
    if (!janelaAdm.open) janelaAdm.showModal();
  };
  const sugerir = (nome) => semAcento(nome.trim().split(/\s+/)[0] || '').replace(/[^a-z0-9]/g, '');
  let mexeu = false;
  function novo() {
    mexeu = false;
    abrirJanela('Novo usuário', `<form id="form-usuario" novalidate><div class="campos uma"><label>Nome<input name="nome" autocomplete="off" maxlength="60"></label>
      <label>Nome de usuário<input name="usuario" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="30"></label>
      <div class="alternar situacao" role="radiogroup" aria-label="Papel">${Object.entries(PAPEIS).map(([k, t], i) => `<label><input type="radio" name="papel" value="${k}" ${i ? '' : 'checked'}><span>${t}</span></label>`).join('')}</div>
      <p class="dica">O leitor começa com o planner vazio. O administrador só administra, sem planner próprio.</p></div><p class="erro" role="alert"></p>
      <div class="janela-pe">${botao('fechar', 'Cancelar')}<button class="botao">Criar usuário</button></div></form>`);
  }
  async function criar(f) {
    const nome = f.nome.value.trim(), usuario = f.usuario.value.trim().toLowerCase(), erro = f.querySelector('.erro'), b = f.querySelector('button:not([type=button])');
    const falha = (campo, t) => { erro.textContent = t; f[campo].focus(); };
    if (!nome) return falha('nome', 'Informe o nome.');
    if (!/^[a-z][a-z0-9_-]{2,29}$/.test(usuario)) return falha('usuario', 'Comece com uma letra e use de 3 a 30 letras sem acento, números ou hífen.');
    if (achar(usuario)) return falha('usuario', 'Já existe um usuário com esse nome.');
    b.disabled = true; b.textContent = 'Criando…';
    try {
      const r = await Planilha.pedir({ acao: 'admCriar', nome, usuario, papel: f.papel.value });
      v.secao = 'usuarios'; v.aberto = null; mostrarConvite(nome, r.convite); carregar();
    } catch (e) { erro.textContent = Conta.texto(e); b.disabled = false; b.textContent = 'Criar usuário'; }
  }
  function mostrarConvite(nome, codigo) {
    const local = ['localhost', '127.0.0.1'].includes(location.hostname);
    abrirJanela('Convite', `<p>Envie este link só para <strong>${esc(nome)}</strong>. Ele vale uma vez, por 7 dias, e não aparece de novo.</p><div class="campos uma depois"><label>Link do convite<input readonly id="link-convite" value="${esc(Conta.link(codigo))}"></label></div>
      ${local ? '<p class="dica depois">O site ainda não foi publicado, então este link só abre neste computador.</p>' : ''}<div class="janela-pe">${botao('fechar', 'Concluir')}${botao('copiarConvite', 'Copiar link', '', '')}</div>`);
  }
  janelaAdm.addEventListener('input', (e) => {
    const f = e.target.form; if (f?.id !== 'form-usuario') return;
    if (e.target.name === 'usuario') mexeu = true; else if (e.target.name === 'nome' && !mexeu) f.usuario.value = sugerir(f.nome.value);
  });
  janelaAdm.addEventListener('submit', (e) => { e.preventDefault(); if (e.target.id === 'form-usuario') criar(e.target); else Conta.enviar(e.target); });

  async function acao({ faz, id }) {
    const u = v.dados && id ? achar(id) : null;
    if (faz === 'secao') { v.secao = id; v.aberto = null; desenhar(); scrollTo(0, 0); }
    else if (faz === 'usuario') { v.secao = 'usuarios'; v.aberto = id; desenhar(); scrollTo(0, 0); }
    else if (faz === 'alertas') { v.secao = 'atividade'; v.tipo = 'alerta'; desenhar(); scrollTo(0, 0); }
    else if (faz === 'atualizar') { v.erro = ''; await carregar(); if (!v.erro) avisar('Dados atualizados.'); }
    else if (faz === 'novo') novo();
    else if (faz === 'fechar') janelaAdm.close();
    else if (faz === 'senha') abrirJanela('Trocar senha', Conta.formSenha());
    else if (faz === 'copiarConvite') Conta.copiar($('#link-convite').value, 'Link copiado.');
    else if (faz === 'convite') { const r = await mandar({ acao: 'admConvite', id }); if (r) mostrarConvite(u.nome, r.convite); }
    else if (faz === 'suspender') { const suspender = u.situacao !== 'suspenso'; if (!suspender || confirm(`Suspender ${u.nome}? A pessoa sai de todos os aparelhos até você reativar.`)) mandar({ acao: 'admSuspender', id, suspender }, suspender ? `${u.nome} está sem acesso.` : `${u.nome} pode entrar de novo.`); }
    else if (faz === 'sairDe') { if (confirm(`Desconectar os aparelhos de ${u.nome}?`)) mandar({ acao: 'admSair', id }, 'Aparelhos desconectados.'); }
    else if (faz === 'excluir') { if (confirm(`Excluir ${u.nome}? A pessoa perde o acesso agora.`)) { v.aberto = null; mandar({ acao: 'admExcluir', id }, `${u.nome} não tem mais acesso.`); } }
    else if (faz === 'copia') mandar({ acao: 'admCopia' }, 'Cópia feita.');
  }
  document.addEventListener('change', (e) => { if (e.target.id === 'tipo-atividade') { v.tipo = e.target.value; desenhar(); $('#tipo-atividade').focus(); } });
  return { tela, acao };
})();
