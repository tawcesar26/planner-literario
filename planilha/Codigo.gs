/**
 * Planner Literário: liga o site à planilha em que este script está instalado.
 * O passo a passo de instalação está em planilha/CONECTAR.md.
 * A linha abaixo limita o script a esta planilha; ele não enxerga o resto do Drive.
 * @OnlyCurrentDoc
 */

const COLUNAS = {
  titulo: 'Livro', autor: 'Autor', inicio: 'Data de Início', termino: 'Data de Término', genero: 'Gênero',
  formato: 'Formato', nota: 'Nota', favorito: 'Favorito', capa: 'Capa', id: 'ID',
};
const LIMITE_CELULA = 49000;
const ABAS = ['Livros', 'Metas', 'Citacoes', 'Listas', 'Config'];
const PAPEIS = { leitor: 'Leitor', admin: 'Administrador' };
const DIA = 864e5;
const VALIDADE = { convite: 7 * DIA, acesso: 180 * DIA, bloqueio: 15 * 60000 };
const MAX_ERROS = 5;

// Dona das abas sem sobrenome (Livros, Metas…). Os outros usuários têm abas como Livros.julia.
const PRINCIPAL = 'emilia';
// Final do nome das abas de quem fez o pedido. Definido a cada pedido, em doPost.
let SUFIXO = '';

/* ---------- para executar no editor ---------- */

/** Execute ao instalar ou atualizar: prepara as abas e mostra os convites de quem ainda não tem senha. */
function configurar() {
  ABAS.forEach(aba_);
  prepararLivros_();
  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  if (!planilha.getSheetByName('Usuarios')) {
    criarAba_('Usuarios', ['Usuário', 'Nome', 'Papel', 'Situação', 'Criado em', 'Último acesso']);
    [[PRINCIPAL, 'Emilia', PAPEIS.leitor], ['admin', 'Administrador', PAPEIS.admin]].forEach((u) => acrescentar_(aba_('Usuarios'), u.concat('Ativo', new Date(), '')));
  }
  if (!planilha.getSheetByName('Atividade')) criarAba_('Atividade', ['Quando', 'Usuário', 'O que fez', 'Tipo']);
  if (!prop_('SEGREDO')) gravarProp_('SEGREDO', codigo_());
  usuarios_().filter((u) => !u.temSenha).forEach((u) => console.log('Convite de ' + u.id + ' (vale uma vez, por 7 dias): ' + convidar_(u.id)));
  console.log('Tudo certo com a planilha.');
}

/** Execute se o administrador esquecer a senha. */
function novoConviteAdmin() {
  usuarios_().filter((u) => u.papel === 'admin').forEach((u) => console.log('Convite de ' + u.id + ' (vale uma vez, por 7 dias): ' + convidar_(u.id)));
}

/* ---------- pedidos do site ---------- */
function doGet() {
  return ContentService.createTextOutput('A ligação do Planner Literário está no ar. Use este endereço no site.');
}

function doPost(e) {
  let resposta;
  try {
    const pedido = JSON.parse(e.postData.contents), trava = LockService.getScriptLock();
    trava.waitLock(20000);
    try {
      resposta = Object.assign({ ok: true }, atender_(pedido));
      SpreadsheetApp.flush();
    } finally {
      trava.releaseLock();
    }
  } catch (erro) {
    resposta = erro && erro.codigo ? { ok: false, erro: erro.codigo } : { ok: false, erro: String((erro && erro.message) || erro) };
  }
  return ContentService.createTextOutput(JSON.stringify(resposta)).setMimeType(ContentService.MimeType.JSON);
}

const ABERTAS = { sal: pedirSal_, entrar: entrar_, convite: verConvite_, criarSenha: criarSenha_ };
const DO_LEITOR = {
  ler: () => lerTudo_(),
  salvarLivro: (p, u) => { salvarLivro_(p.livro); registrar_(u.id, 'Salvou um livro', 'livro'); },
  excluirLivro: (p, u) => { excluirLivro_(p.id); registrar_(u.id, 'Excluiu um livro', 'livro'); },
  salvarConfig: (p, u) => { salvarConfig_(p.partes); registrar_(u.id, 'Mudou metas, listas ou aparência', 'config'); },
};
const DO_ADMIN = {
  admResumo: () => admResumo_(), admCriar: admCriar_, admConvite: admConvite_, admSuspender: admSuspender_,
  admSair: admSair_, admExcluir: admExcluir_, admCopia: (p, u) => { copiar_(); registrar_(u.id, 'Fez uma cópia de segurança', 'sistema'); },
};
const DE_TODOS = { sair: sair_, trocarSenha: trocarSenha_ };

/** Confere quem pede e o que pode pedir. É aqui, e não no site, que os dados de cada um ficam separados. */
function atender_(p) {
  const acao = String(p.acao || ''), tem = (lista) => Object.prototype.hasOwnProperty.call(lista, acao);
  if (tem(ABERTAS)) return ABERTAS[acao](p);
  const u = quemPede_(p);
  if (tem(DE_TODOS)) return DE_TODOS[acao](p, u);
  if (tem(DO_ADMIN)) { if (u.papel !== 'admin') falhar_('permissao'); return DO_ADMIN[acao](p, u); }
  if (!tem(DO_LEITOR)) throw new Error('Pedido desconhecido.');
  if (u.papel !== 'leitor') falhar_('permissao');
  SUFIXO = sufixo_(u.id);
  if (acao !== 'ler') copiaDaSemana_();
  return DO_LEITOR[acao](p, u);
}

function quemPede_(p) {
  // A chave antiga continua valendo como emilia até ela criar a senha.
  const chave = prop_('CHAVE');
  if (!p.acesso) {
    if (!chave || p.chave !== chave) falhar_('chave');
    const dona = achar_(PRINCIPAL);
    if (!dona) throw new Error('Execute a função configurar no Apps Script.');
    if (dona.situacao === 'suspenso') falhar_('suspenso');
    return dona;
  }
  const nome = 'acesso:' + resumo_(p.acesso), acesso = json_(nome), u = acesso && achar_(acesso.u);
  if (!u || Date.now() - acesso.visto > VALIDADE.acesso) { if (acesso) apagarProp_(nome); falhar_('acesso'); }
  if (u.situacao === 'suspenso') falhar_('suspenso');
  if (Date.now() - acesso.visto > 36e5) { acesso.visto = Date.now(); gravarJson_(nome, acesso); marcarAcesso_(u); }
  u.acesso = nome;
  return u;
}

/* ---------- entrada ---------- */
// A senha nunca chega aqui: o navegador manda uma prova calculada com ela (PBKDF2), e só o resumo da prova é guardado.
const PROVA = /^[0-9a-f]{64}$/, SAL = /^[0-9a-f]{32}$/;

function pedirSal_(p) {
  const id = idDe_(p.usuario), senha = json_('senha:' + id);
  // Para um usuário que não existe, devolve um sal inventado, sempre o mesmo, para não revelar quem tem conta.
  return { sal: senha ? senha.sal : resumo_('sal:' + id).slice(0, 32) };
}

function entrar_(p) {
  const id = idDe_(p.usuario), u = achar_(id);
  conferirSenha_(id, p.prova);
  if (!u) falhar_('senha');
  if (u.situacao === 'suspenso') falhar_('suspenso');
  return abrirAcesso_(u, p.aparelho);
}

function conferirSenha_(id, prova) {
  const existe = !!json_('senha:' + id), nome = 'erros:' + resumo_(id).slice(0, 32), cache = CacheService.getScriptCache();
  // Erros de usuários que não existem ficam só na memória temporária, para não encher o armazenamento.
  const erros = (existe ? json_(nome) : JSON.parse(cache.get(nome) || 'null')) || { n: 0, ate: 0 };
  if (erros.ate > Date.now()) falhar_('bloqueado');
  const senha = json_('senha:' + id);
  if (senha && PROVA.test(prova) && senha.resumo === resumo_(prova)) { apagarProp_(nome); return; }
  erros.n = erros.ate ? 1 : erros.n + 1; erros.ate = 0;
  if (erros.n >= MAX_ERROS) {
    erros.ate = Date.now() + VALIDADE.bloqueio;
    if (existe) registrar_(id, 'Entrada bloqueada por 15 minutos após ' + MAX_ERROS + ' senhas erradas', 'alerta');
  }
  if (existe) gravarJson_(nome, erros); else cache.put(nome, JSON.stringify(erros), VALIDADE.bloqueio / 1000);
  falhar_(erros.ate ? 'bloqueado' : 'senha');
}

function abrirAcesso_(u, aparelho) {
  const codigo = codigo_(), nomeAparelho = ['Computador', 'Celular'].indexOf(aparelho) < 0 ? 'Outro aparelho' : aparelho;
  gravarJson_('acesso:' + resumo_(codigo), { u: u.id, aparelho: nomeAparelho, visto: Date.now() });
  marcarAcesso_(u);
  registrar_(u.id, 'Entrou (' + nomeAparelho.toLowerCase() + ')', 'acesso');
  return { acesso: codigo, usuario: u.id, nome: u.nome, papel: u.papel, principal: u.id === PRINCIPAL };
}

function convite_(p) {
  const nome = 'convite:' + resumo_(String(p.convite || '')), c = json_(nome), u = c && achar_(c.u);
  if (!u || c.ate < Date.now()) falhar_('convite');
  if (u.situacao === 'suspenso') falhar_('suspenso');
  return u;
}

function verConvite_(p) {
  const u = convite_(p);
  return { usuario: u.id, nome: u.nome };
}

function criarSenha_(p) {
  const u = convite_(p);
  guardarSenha_(u.id, p);
  apagarDoUsuario_('convite:', u.id);
  apagarDoUsuario_('acesso:', u.id);
  // Com a senha criada, a chave antiga deixa de valer.
  if (u.id === PRINCIPAL) apagarProp_('CHAVE');
  return abrirAcesso_(u, p.aparelho);
}

function trocarSenha_(p, u) {
  if (!u.acesso) falhar_('acesso');
  conferirSenha_(u.id, p.atual);
  guardarSenha_(u.id, p);
  apagarDoUsuario_('acesso:', u.id, u.acesso);
  registrar_(u.id, 'Trocou a senha', 'acesso');
}

function guardarSenha_(id, p) {
  if (!PROVA.test(p.prova) || !SAL.test(p.sal)) throw new Error('Senha inválida.');
  gravarJson_('senha:' + id, { sal: p.sal, resumo: resumo_(p.prova) });
  apagarProp_('erros:' + resumo_(id).slice(0, 32));
}

function sair_(p, u) {
  if (u.acesso) apagarProp_(u.acesso);
}

function convidar_(id) {
  apagarDoUsuario_('convite:', id);
  const codigo = codigo_();
  gravarJson_('convite:' + resumo_(codigo), { u: id, ate: Date.now() + VALIDADE.convite });
  return codigo;
}

/* ---------- administração ---------- */
function admResumo_() {
  const acessos = entradas_('acesso:'), convites = entradas_('convite:').filter((c) => c.v.ate > Date.now());
  const usuarios = usuarios_().map((u) => {
    let numeros = null;
    if (u.papel === 'leitor') {
      SUFIXO = sufixo_(u.id);
      try { numeros = numeros_(lerLivros_()); } catch (erro) { numeros = { erro: String(erro.message || erro) }; }
    }
    return {
      id: u.id, nome: u.nome, papel: u.papel, principal: u.id === PRINCIPAL, visto: u.visto,
      situacao: u.situacao === 'suspenso' ? 'suspenso' : u.temSenha ? 'ativo' : 'convidado', convite: convites.some((c) => c.v.u === u.id),
      aparelhos: acessos.filter((a) => a.v.u === u.id).map((a) => ({ nome: a.v.aparelho, visto: a.v.visto })).sort((a, b) => b.visto - a.visto),
      numeros: numeros,
    };
  });
  const abas = SpreadsheetApp.getActiveSpreadsheet().getSheets();
  return {
    usuarios: usuarios,
    atividade: linhas_('Atividade', 4).slice(-200).reverse().map((l) => ({ quando: l[0] instanceof Date ? l[0].getTime() : 0, usuario: limpo_(l[1]), texto: limpo_(l[2]), tipo: limpo_(l[3]) })),
    celulas: abas.reduce((s, a) => s + a.getMaxRows() * a.getMaxColumns(), 0),
    copias: datasDasCopias_(),
  };
}

/** Só números: os títulos dos livros não vão para o administrador. */
function numeros_(livros) {
  const hoje = iso_(new Date()), vistos = {}, porAno = {}, conta = (f) => livros.filter(f).length;
  const fim = livros.filter((l) => l.termino), notas = fim.filter((l) => l.nota);
  fim.forEach((l) => { const a = l.termino.slice(0, 4); porAno[a] = (porAno[a] || 0) + 1; });
  return {
    livros: livros.length, lendo: livros.length - fim.length, porAno: porAno, media: notas.length ? notas.reduce((s, l) => s + l.nota, 0) / notas.length : 0,
    revisar: {
      genero: conta((l) => !l.genero), formato: conta((l) => !l.formato), autor: conta((l) => !l.autor), data: conta((l) => !l.inicio && !l.termino),
      nota: conta((l) => l.termino && !l.nota), futuro: conta((l) => (l.termino || l.inicio) > hoje),
      repetido: conta((l) => { const k = [l.titulo, l.autor, l.inicio].join('|').toLowerCase(), ja = vistos[k]; vistos[k] = true; return ja; }),
      parado: conta((l) => !l.termino && l.inicio && Date.now() - Date.parse(l.inicio) > 60 * DIA),
    },
  };
}

function admCriar_(p, eu) {
  const id = idDe_(p.usuario), nome = String(p.nome || '').trim().slice(0, 60);
  if (!/^[a-z][a-z0-9_-]{2,29}$/.test(id)) throw new Error('Nome de usuário inválido.');
  if (!nome) throw new Error('Informe o nome.');
  if (!Object.prototype.hasOwnProperty.call(PAPEIS, p.papel)) throw new Error('Papel inválido.');
  if (achar_(id)) throw new Error('Já existe um usuário com esse nome.');
  if (p.papel === 'leitor') {
    SUFIXO = sufixo_(id);
    criarAba_('Livros' + SUFIXO, Object.keys(COLUNAS).map((c) => COLUNAS[c]));
    criarAba_('Metas' + SUFIXO, ['Ano', 'Meta de livros']);
    criarAba_('Citacoes' + SUFIXO, ['Citação', 'Autor e livro']);
    criarAba_('Listas' + SUFIXO, ['Gêneros', 'Formatos']);
    criarAba_('Config' + SUFIXO, ['Opção', 'Valor']);
    reescrever_('Listas', [['Romance', 'Físico'], ['Fantasia', 'E-book'], ['Não ficção', 'Audiolivro'], ['Suspense', ''], ['Poesia', '']]);
    prepararLivros_();
  }
  acrescentar_(aba_('Usuarios'), [texto_(id), texto_(nome), PAPEIS[p.papel], 'Ativo', new Date(), '']);
  registrar_(eu.id, 'Criou o usuário ' + id, 'sistema');
  return { convite: convidar_(id) };
}

function admConvite_(p, eu) {
  const u = alvo_(p);
  registrar_(eu.id, 'Gerou um convite para ' + u.id, 'sistema');
  return { convite: convidar_(u.id) };
}

function admSuspender_(p, eu) {
  const u = alvo_(p), suspender = !!p.suspender;
  if (suspender) { naoEu_(u, eu); apagarDoUsuario_('acesso:', u.id); }
  aba_('Usuarios').getRange(u.linha, 4).setValue(suspender ? 'Suspenso' : 'Ativo');
  registrar_(eu.id, (suspender ? 'Suspendeu ' : 'Reativou ') + u.id, 'sistema');
}

function admSair_(p, eu) {
  const u = alvo_(p);
  apagarDoUsuario_('acesso:', u.id, eu.acesso);
  registrar_(eu.id, 'Desconectou os aparelhos de ' + u.id, 'sistema');
}

/** Tira o acesso e esconde as abas da pessoa. Nada é apagado: quem tem a planilha decide depois. */
function admExcluir_(p, eu) {
  const u = alvo_(p);
  naoEu_(u, eu);
  if (u.id === PRINCIPAL) throw new Error('Este usuário é dono das abas principais e não pode ser excluído.');
  ['acesso:', 'convite:'].forEach((t) => apagarDoUsuario_(t, u.id));
  apagarProp_('senha:' + u.id);
  const planilha = SpreadsheetApp.getActiveSpreadsheet(), quando = Utilities.formatDate(new Date(), planilha.getSpreadsheetTimeZone(), 'yyyy-MM-dd HHmmss');
  ABAS.concat('Excluídos').forEach((nome) => {
    const aba = planilha.getSheetByName(nome + sufixo_(u.id));
    if (aba) { aba.setName('Removido ' + quando + ' ' + nome + sufixo_(u.id)); aba.hideSheet(); }
  });
  aba_('Usuarios').deleteRow(u.linha);
  registrar_(eu.id, 'Excluiu o usuário ' + u.id, 'sistema');
}

function alvo_(p) {
  return achar_(idDe_(p.id)) || (() => { throw new Error('Usuário não encontrado.'); })();
}

function naoEu_(u, eu) {
  if (u.id === eu.id) throw new Error('Você não pode fazer isso com a sua própria conta.');
}

/* ---------- cópias de segurança ---------- */
const COPIA = /^Cópia (\d{4}-\d{2}-\d{2}) /;

function datasDasCopias_() {
  const datas = {};
  SpreadsheetApp.getActiveSpreadsheet().getSheets().forEach((a) => { const m = COPIA.exec(a.getName()); if (m) datas[m[1]] = true; });
  return Object.keys(datas).sort().reverse();
}

/** Copia a aba Livros de cada leitor para abas ocultas e guarda as duas cópias mais recentes. */
function copiar_() {
  const planilha = SpreadsheetApp.getActiveSpreadsheet(), hoje = iso_(new Date());
  usuarios_().filter((u) => u.papel === 'leitor').forEach((u) => {
    const nome = 'Cópia ' + hoje + ' Livros' + sufixo_(u.id), antiga = planilha.getSheetByName(nome);
    if (antiga) planilha.deleteSheet(antiga);
    planilha.getSheetByName('Livros' + sufixo_(u.id)).copyTo(planilha).setName(nome).hideSheet();
  });
  const guardar = datasDasCopias_().slice(0, 2);
  planilha.getSheets().forEach((a) => { const m = COPIA.exec(a.getName()); if (m && guardar.indexOf(m[1]) < 0) planilha.deleteSheet(a); });
  gravarProp_('COPIA', String(Date.now()));
}

/** Antes de uma gravação, faz a cópia da semana. Se falhar, a gravação segue. */
function copiaDaSemana_() {
  if (Date.now() - Number(prop_('COPIA') || 0) < 7 * DIA) return;
  try { copiar_(); registrar_('sistema', 'Fez a cópia de segurança da semana', 'sistema'); } catch (erro) {
    gravarProp_('COPIA', String(Date.now() - 6 * DIA));
    registrar_('sistema', 'Não conseguiu fazer a cópia de segurança', 'alerta');
  }
}

/* ---------- usuários ---------- */
function usuarios_() {
  const hora = (v) => (v instanceof Date ? v.getTime() : 0), senhas = Object.create(null);
  entradas_('senha:').forEach((s) => { senhas[s.nome.slice(6)] = true; });
  return linhas_('Usuarios', 6).map((l, i) => ({
    linha: i + 2, id: idDe_(l[0]), nome: limpo_(l[1]) || limpo_(l[0]), papel: String(l[2]).trim() === PAPEIS.admin ? 'admin' : 'leitor',
    situacao: /^s/i.test(String(l[3]).trim()) ? 'suspenso' : 'ativo', visto: hora(l[5]), temSenha: !!senhas[idDe_(l[0])],
  })).filter((u) => u.id);
}

function achar_(id) {
  return usuarios_().filter((u) => u.id === id)[0] || null;
}

function marcarAcesso_(u) {
  aba_('Usuarios').getRange(u.linha, 6).setValue(new Date());
}

function idDe_(v) {
  return limpo_(v).toLowerCase().slice(0, 40);
}

/** Tira o apóstrofo que marca texto, se ele tiver ficado no valor. */
function limpo_(v) {
  return String(v === undefined || v === null ? '' : v).replace(/^'/, '').trim();
}

/** Escreve uma linha no fim da aba, criando espaço se faltar. */
function acrescentar_(aba, valores) {
  const linha = aba.getLastRow() + 1;
  if (linha > aba.getMaxRows()) aba.insertRowAfter(aba.getMaxRows());
  aba.getRange(linha, 1, 1, valores.length).setValues([valores]);
}

function sufixo_(id) {
  return id === PRINCIPAL ? '' : '.' + id;
}

function registrar_(usuario, texto, tipo) {
  const aba = aba_('Atividade');
  acrescentar_(aba, [new Date(), texto_(usuario), texto_(texto), tipo]);
  // Guarda 90 dias e no máximo 2 mil linhas.
  const n = aba.getLastRow() - 1, limite = Date.now() - 90 * DIA;
  if (n < 2) return;
  const datas = aba.getRange(2, 1, Math.min(n, 100), 1).getValues();
  let velhas = Math.max(0, n - 2000);
  while (velhas < datas.length && datas[velhas][0] instanceof Date && datas[velhas][0].getTime() < limite) velhas++;
  if (velhas) aba.deleteRows(2, Math.min(velhas, n - 1));
}

/* ---------- segredos ---------- */
function falhar_(codigo) {
  const erro = new Error(codigo);
  erro.codigo = codigo;
  throw erro;
}

function codigo_() {
  return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
}

function resumo_(texto) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, prop_('SEGREDO') + '|' + texto, Utilities.Charset.UTF_8).map((b) => ('0' + (b & 255).toString(16)).slice(-2)).join('');
}

function prop_(nome) { return PropertiesService.getScriptProperties().getProperty(nome); }
function gravarProp_(nome, valor) { PropertiesService.getScriptProperties().setProperty(nome, valor); }
function apagarProp_(nome) { PropertiesService.getScriptProperties().deleteProperty(nome); }
function json_(nome) { return JSON.parse(prop_(nome) || 'null'); }
function gravarJson_(nome, valor) { gravarProp_(nome, JSON.stringify(valor)); }

function entradas_(tipo) {
  const todas = PropertiesService.getScriptProperties().getProperties();
  return Object.keys(todas).filter((n) => n.indexOf(tipo) === 0).map((n) => ({ nome: n, v: JSON.parse(todas[n]) }));
}

function apagarDoUsuario_(tipo, id, menos) {
  entradas_(tipo).forEach((x) => { if (x.v.u === id && x.nome !== menos) apagarProp_(x.nome); });
}

/* ---------- leitura ---------- */
function lerTudo_() {
  const metas = {};
  linhas_('Metas').forEach((l) => { if (Number(l[0]) && Number(l[1])) metas[Number(l[0])] = Number(l[1]); });
  const config = {};
  linhas_('Config').forEach((l) => { if (l[0]) config[l[0]] = String(l[1]); });
  const listas = linhas_('Listas');
  return {
    livros: lerLivros_(),
    metas: metas,
    citacoes: linhas_('Citacoes').filter((l) => l[0]).map((l) => ({ texto: String(l[0]), fonte: String(l[1]) })),
    listas: { generos: listas.map((l) => String(l[0])).filter(String), formatos: listas.map((l) => String(l[1])).filter(String) },
    config: config,
    // Só a dona da planilha recebe o endereço dela.
    endereco: SUFIXO ? '' : SpreadsheetApp.getActiveSpreadsheet().getUrl(),
  };
}

function lerLivros_() {
  const aba = aba_('Livros'), col = colunas_(aba), n = aba.getLastRow() - 1;
  if (n < 1) return [];
  const area = aba.getRange(2, 1, n, aba.getLastColumn()), valores = area.getValues(), textos = area.getDisplayValues();
  const vistos = {}, livros = [];
  valores.forEach((v, i) => {
    const t = (campo) => String(textos[i][col[campo]]).trim();
    if (!t('titulo')) return;
    let id = t('id');
    // Livro digitado direto na planilha, ou linha copiada, ganha um ID próprio.
    if (!id || vistos[id]) {
      id = 'p' + Utilities.getUuid().slice(0, 13);
      aba.getRange(i + 2, col.id + 1).setValue(texto_(id));
    }
    vistos[id] = true;
    livros.push({
      id: id, titulo: t('titulo'), autor: t('autor'), inicio: iso_(v[col.inicio]), termino: iso_(v[col.termino]),
      genero: t('genero'), formato: t('formato'), nota: Number(String(v[col.nota]).replace(',', '.')) || 0,
      favorito: /^s/i.test(t('favorito')), capa: String(v[col.capa]),
    });
  });
  return livros;
}

/* ---------- gravação ---------- */
function salvarLivro_(l) {
  const data = /^\d{4}-\d{2}-\d{2}$/;
  if (!l || !l.id || !String(l.titulo || '').trim()) throw new Error('Livro sem nome.');
  if (!data.test(l.inicio) || (l.termino && (!data.test(l.termino) || l.termino < l.inicio))) throw new Error('Datas inválidas em "' + l.titulo + '".');
  if (!(Number(l.nota || 0) >= 0 && Number(l.nota || 0) <= 5)) throw new Error('Nota inválida em "' + l.titulo + '".');
  if (String(l.capa || '').length > LIMITE_CELULA) throw new Error('A capa de "' + l.titulo + '" é grande demais.');
  const aba = aba_('Livros'), col = colunas_(aba);
  let linha = linhaDoLivro_(aba, col, l.id);
  if (!linha) {
    linha = aba.getLastRow() + 1;
    if (linha > aba.getMaxRows()) aba.insertRowAfter(aba.getMaxRows());
  }
  const gravar = (campo, valor, formato) => {
    const celula = aba.getRange(linha, col[campo] + 1);
    if (formato) celula.setNumberFormat(formato);
    celula.setValue(valor);
  };
  ['titulo', 'autor', 'genero', 'formato', 'capa', 'id'].forEach((c) => gravar(c, texto_(l[c])));
  gravar('inicio', dia_(l.inicio), 'dd/mm/yyyy');
  gravar('termino', l.termino ? dia_(l.termino) : '', 'dd/mm/yyyy');
  gravar('nota', Number(l.nota) || '', '0.0');
  gravar('favorito', l.favorito ? 'Sim' : '');
  return {};
}

/** Copia o livro para a aba Excluídos antes de tirar da lista. */
function excluirLivro_(id) {
  const aba = aba_('Livros'), linha = linhaDoLivro_(aba, colunas_(aba), id);
  if (!linha) return {};
  const planilha = SpreadsheetApp.getActiveSpreadsheet(), largura = aba.getLastColumn();
  let lixo = planilha.getSheetByName('Excluídos' + SUFIXO);
  if (!lixo) {
    lixo = planilha.insertSheet('Excluídos' + SUFIXO, planilha.getNumSheets());
    aba.getRange(1, 1, 1, largura).copyTo(lixo.getRange(1, 1));
  }
  aba.getRange(linha, 1, 1, largura).copyTo(lixo.getRange(lixo.getLastRow() + 1, 1));
  aba.deleteRow(linha);
  return {};
}

/** Recebe só as partes que mudaram, para um aparelho não desfazer o que outro fez. */
function salvarConfig_(partes) {
  if (partes.config) {
    const aba = aba_('Config'), chaves = linhas_('Config').map((l) => l[0]);
    Object.keys(partes.config).forEach((k) => {
      const valor = String(partes.config[k]);
      if (valor.length > LIMITE_CELULA) throw new Error('A imagem do mascote é grande demais.');
      let i = chaves.indexOf(k);
      if (i < 0) { i = chaves.push(k) - 1; aba.getRange(i + 2, 1).setValue(texto_(k)); }
      aba.getRange(i + 2, 2).setValue(texto_(valor));
    });
  }
  if (partes.metas) {
    const aba = aba_('Metas'), lista = linhas_('Metas').map((l) => Number(l[0]));
    Object.keys(partes.metas).forEach((a) => { if (lista.indexOf(Number(a)) < 0) { lista.push(Number(a)); aba.getRange(lista.length + 1, 1).setValue(Number(a)); } });
    lista.forEach((a, i) => aba.getRange(i + 2, 2).setValue(partes.metas[a] || ''));
  }
  if (partes.citacoes) reescrever_('Citacoes', partes.citacoes.map((c) => [c.texto, c.fonte]));
  if (partes.listas) {
    const g = partes.listas.generos, f = partes.listas.formatos, n = Math.max(g.length, f.length);
    reescrever_('Listas', Array.from({ length: n }, (_, i) => [g[i] || '', f[i] || '']));
  }
  return {};
}

/* ---------- apoio ---------- */
const COMUNS = ['Usuarios', 'Atividade'];

/** Abre a aba de quem fez o pedido; Usuarios e Atividade são de todos. */
function aba_(nome) {
  const completo = COMUNS.indexOf(nome) < 0 ? nome + SUFIXO : nome, aba = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(completo);
  if (!aba) throw new Error('Não encontrei a aba "' + completo + '" na planilha.' + (COMUNS.indexOf(nome) >= 0 ? ' Execute a função configurar no Apps Script.' : ''));
  return aba;
}

function criarAba_(nome, titulos) {
  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  if (planilha.getSheetByName(nome)) throw new Error('Já existe uma aba "' + nome + '" na planilha.');
  const aba = planilha.insertSheet(nome, planilha.getNumSheets());
  aba.deleteColumns(titulos.length + 1, aba.getMaxColumns() - titulos.length);
  aba.deleteRows(101, aba.getMaxRows() - 100);
  aba.getRange(1, 1, 1, titulos.length).setValues([titulos]).setFontWeight('bold');
  aba.setFrozenRows(1);
  return aba;
}

/** Sugere as opções da aba Listas sem recusar um gênero ou formato que saiu dela. */
function prepararLivros_() {
  const livros = aba_('Livros'), col = colunas_(livros), listas = aba_('Listas');
  [['genero', 'A2:A60'], ['formato', 'B2:B60']].forEach(([campo, opcoes]) => {
    const regra = SpreadsheetApp.newDataValidation().requireValueInRange(listas.getRange(opcoes), true).setAllowInvalid(true).build();
    livros.getRange(2, col[campo] + 1, Math.max(1, livros.getMaxRows() - 1), 1).setDataValidation(regra);
  });
}

function colunas_(aba) {
  const titulos = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0].map((t) => String(t).trim()), col = {};
  Object.keys(COLUNAS).forEach((campo) => {
    col[campo] = titulos.indexOf(COLUNAS[campo]);
    if (col[campo] < 0) throw new Error('Não encontrei a coluna "' + COLUNAS[campo] + '" na aba Livros.');
  });
  return col;
}

function linhas_(nome, colunas) {
  const aba = aba_(nome), n = aba.getLastRow() - 1;
  return n < 1 ? [] : aba.getRange(2, 1, n, colunas || 2).getValues();
}

function reescrever_(nome, linhas) {
  const aba = aba_(nome), antigas = aba.getLastRow() - 1;
  if (antigas > 0) aba.getRange(2, 1, antigas, 2).clearContent();
  if (linhas.length >= aba.getMaxRows()) aba.insertRowsAfter(aba.getMaxRows(), linhas.length + 1 - aba.getMaxRows());
  if (linhas.length) aba.getRange(2, 1, linhas.length, 2).setValues(linhas.map((l) => l.map(texto_)));
}

function linhaDoLivro_(aba, col, id) {
  const n = aba.getLastRow() - 1;
  if (n < 1) return 0;
  const i = aba.getRange(2, col.id + 1, n, 1).getDisplayValues().findIndex((l) => String(l[0]).trim() === String(id));
  return i < 0 ? 0 : i + 2;
}

/** O apóstrofo faz a planilha guardar como texto títulos como "1984", "Maio 68" ou "=...". */
function texto_(v) {
  const t = String(v === undefined || v === null ? '' : v);
  return t ? "'" + t : '';
}

function dia_(iso) {
  return Utilities.parseDate(iso, SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone(), 'yyyy-MM-dd');
}

function iso_(v) {
  if (Object.prototype.toString.call(v) === '[object Date]') return Utilities.formatDate(v, SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone(), 'yyyy-MM-dd');
  const m = /^\s*(\d{1,2})\/(\d{1,2})\/(\d{4})\s*$/.exec(String(v));
  return m && m[1] <= 31 && m[2] <= 12 ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : '';
}
