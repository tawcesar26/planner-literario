// Conta e dados no Firestore. Quem confere as permissões são as regras (firestore.rules), não este arquivo.
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { arrayRemove, arrayUnion, collection, doc, getDocsFromServer, onSnapshot, serverTimestamp, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { CANTOS, CORES, corValida, FONTES, TEMAS } from '../aparencia.js';
import { perfilNoTopo } from '../blocos.js';
import { metaMaior, numeros } from '../calculos.js';
import { desenhar, redesenhar } from '../navegacao.js';
import { desfazerAjuste } from '../pagina.js';
import { $, avisar, confirmar, opcionais } from '../util.js';
import { capaEnviada, guardarCapa, idDaCapa, refDaCapa } from './capas.js';
import { anosSemMeta, anosValidos, citacoes as citacoesValidas, homeValida, imagensDoPerfil, listasValidas, mesesProprios, mesesValidos, nomeDoCacto, opcoes, perfilValido, temposValidos } from './conferencia.js';
import { NOME_DO_CACTO, estado, ui } from './estado.js';
import { auth, db } from './firebase.js';

export const Banco = (() => {
  const SITUACOES = {
    salvo: 'Salvo', salvando: 'Salvando…', atualizando: 'Atualizando…',
    internet: 'Sem internet', recusado: 'Não foi possível salvar',
  };
  // abrindo, fora (sem conta), negado (conta sem acesso), semContato (nada para mostrar) ou pronto.
  let fase = 'abrindo', motivo = '', negado = '', conta = null, saindo = false, recusado = false;
  // Última versão recebida: livros por id, com os da lixeira, e as partes de ajustes que já existem no banco.
  let brutos = new Map(), noBanco = {}, ultima = null, pararDados = [];
  const recebido = { livros: null, ajustes: null }; // metadados do último aviso de cada coleção
  const PADRAO = partes();

  const meu = (...caminho) => doc(db, 'usuarios', conta.uid, ...caminho);
  const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  /* ---------- ajustes: estado do site <-> banco ---------- */
  function partes() {
    const c = estado.config, proprio = c.mascotes.find((m) => m[0] === 'Meu mascote');
    return {
      aparencia: {
        nome: c.nome, mascote: c.mascotes.find((m) => m[1] === c.mascote)[0], mascoteImagem: proprio ? proprio[1] : '', fala: c.fala, tema: c.tema,
        cores: { ...Object.fromEntries(Object.keys(CORES).filter((k) => c.cores[k]).map((k) => [k, c.cores[k]])), ...(c.mesesProprios && { meses: [...c.mesesProprios] }), ...(c.perfil && { perfil: structuredClone(c.perfil) }), ...(c.cacto !== NOME_DO_CACTO && { cacto: c.cacto }) }, fonte: c.fonte, cantos: c.cantos,
        coresMeses: [...c.coresMeses], home: c.home.map(([bloco, largura]) => ({ bloco, largura })),
      },
      metas: { anos: { ...c.metas }, semMeta: [...c.semMeta].sort() },
      listas: { generos: [...c.generos], formatos: [...c.formatos] },
      citacoes: { itens: estado.citacoes.map(({ texto, fonte }) => ({ texto, fonte })) },
      minhasListas: { itens: estado.listas.map((l) => ({ ...l, livros: [...l.livros] })) }, // `listas`, acima, são os gêneros e formatos
    };
  }
  // Uma versão futura pode gravar temas ou blocos que esta não conhece: esses ficam de fora. Um item estragado também, para não impedir o site de abrir.
  function aplicar(p) {
    const { aparencia: a, metas, listas, citacoes, minhasListas } = structuredClone(p), c = estado.config;
    c.nome = a.nome || PADRAO.aparencia.nome; c.fala = a.fala;
    c.tema = Object.hasOwn(TEMAS, a.tema) ? a.tema : PADRAO.aparencia.tema;
    c.fonte = Object.hasOwn(FONTES, a.fonte) ? a.fonte : PADRAO.aparencia.fonte;
    c.cantos = Object.hasOwn(CANTOS, a.cantos) ? a.cantos : PADRAO.aparencia.cantos;
    c.cores = Object.fromEntries(Object.entries(a.cores).filter(([k, v]) => Object.hasOwn(CORES, k) && corValida(v)));
    c.coresMeses = mesesValidos(a.coresMeses, PADRAO.aparencia.coresMeses);
    c.mesesProprios = mesesProprios(a.cores); c.perfil = perfilValido(a.cores.perfil); c.cacto = nomeDoCacto(a.cores.cacto);
    c.home = perfilNoTopo(homeValida(a.home).map(({ bloco, largura }) => [bloco, largura]));
    c.mascotes = c.mascotes.filter((m) => m[0] !== 'Meu mascote');
    if (a.mascoteImagem) c.mascotes.push(['Meu mascote', a.mascoteImagem]);
    c.mascote = (c.mascotes.find((m) => m[0] === a.mascote) || c.mascotes[0])[1];
    c.metas = anosValidos(metas.anos); c.semMeta = anosSemMeta(metas.semMeta, c.metas);
    c.generos = opcoes(listas.generos, PADRAO.listas.generos); c.formatos = opcoes(listas.formatos, PADRAO.listas.formatos); estado.citacoes = citacoesValidas(citacoes.itens).itens; estado.listas = listasValidas(minhasListas.itens);
  }
  const juntar = (base, mudancas) => Object.fromEntries(Object.keys(base).map((k) => [k, { ...base[k], ...mudancas?.[k] }]));
  /** Só os campos mudados e não salvos, para um aparelho não desfazer o que outro fez; null se não houver. */
  function rascunho() {
    if (!ultima) return null;
    const agora = partes(), d = {};
    for (const k in agora) for (const f in agora[k]) if (!igual(agora[k][f], ultima[k][f])) (d[k] ??= {})[f] = agora[k][f];
    return Object.keys(d).length ? d : null;
  }

  /* ---------- entrada ---------- */
  function mudarFase(nova, porque = '') { fase = nova; motivo = porque; desenhar(); }
  function abrir() {
    desenhar();
    onAuthStateChanged(auth, (u) => {
      if (saindo) return;
      if (!u) return conta ? location.reload() : mudarFase('fora'); // saiu em outra aba
      ouvirAcesso(u);
    });
  }
  const entrar = () => {
    const google = new GoogleAuthProvider();
    google.setCustomParameters({ prompt: 'select_account' });
    return signInWithPopup(auth, google);
  };
  // O cadastro é acompanhado ao vivo: suspender ou liberar alguém vale na hora.
  function ouvirAcesso(u) {
    const email = u.email.toLowerCase();
    if (fase !== 'abrindo') mudarFase('abrindo');
    onSnapshot(doc(db, 'acessos', email), { includeMetadataChanges: true }, (s) => {
      // Uma mudança ainda não confirmada não vale: as regras do servidor não a conhecem.
      if (saindo || s.metadata.hasPendingWrites) return;
      if (!s.exists()) return s.metadata.fromCache ? mudarFase('semContato') : negar('naoLiberado', email);
      const { nome, papel, temPlanner, situacao } = s.data();
      if (situacao !== 'ativo') return negar('suspenso', email);
      const nova = { uid: u.uid, email, nome, papel, temPlanner };
      if (igual(nova, conta) && fase !== 'semContato') return;
      const ouvindo = conta?.temPlanner;
      conta = nova;
      if (!temPlanner) { pararDeOuvir(); mudarFase('pronto'); anotar(); } else if (!ouvindo) ouvirDados(); else redesenhar();
    }, (e) => (saindo ? null : e.code === 'permission-denied' ? negar('regras', email) : mudarFase('semContato')));
  }
  function negar(porque, email) { pararDeOuvir(); conta = null; anotado = ''; negado = email; document.querySelectorAll('dialog[open]').forEach((d) => d.close()); mudarFase('negado', porque); }

  /* ---------- leitura ---------- */
  function pararDeOuvir() { pararDados.forEach((f) => f()); pararDados = []; recebido.livros = recebido.ajustes = null; ultima = null; brutos = new Map(); noBanco = {}; }
  function ouvirDados() {
    pararDeOuvir();
    if (fase !== 'abrindo') mudarFase('abrindo');
    pararDados = Object.entries({ livros: receberLivros, ajustes: receberAjustes }).map(([parte, receber]) => onSnapshot(collection(db, 'usuarios', conta.uid, parte), { includeMetadataChanges: true }, (s) => {
      const primeira = !recebido[parte], antes = retrato();
      recebido[parte] = s.metadata;
      if (primeira || s.docChanges().length) receber(s);
      // A confirmação de uma gravação também chega aqui, mas não muda nada na tela.
      mostrar(primeira || antes !== retrato());
    }, (e) => { console.error(e); if (fase === 'abrindo') mudarFase('semContato'); }));
  }
  function receberLivros(s) {
    // "estimate": sem isso, um livro excluído voltaria à estante até a data chegar do servidor.
    brutos = new Map(s.docs.map((d) => [d.id, { ...d.data({ serverTimestamps: 'estimate' }), id: d.id }]));
    estado.livros = [...brutos.values()].filter((l) => !l.excluidoEm).map(({ atualizadoEm, excluidoEm, ...l }) => l);
  }
  // Traz as novidades sem perder o que ainda não foi salvo na tela.
  function receberAjustes(s) {
    const r = rascunho();
    noBanco = Object.fromEntries(s.docs.map((d) => { const { atualizadoEm, ...dados } = d.data(); return [d.id, dados]; }));
    aplicar(juntar(PADRAO, noBanco)); ultima = partes(); estado.tempos = temposValidos([...Object.keys(noBanco).filter((k) => /^tempos\d{4}$/.test(k)).flatMap((k) => noBanco[k].itens), ...aEnviar()]);
    if (r) aplicar(juntar(ultima, r));
  }
  // Compara só o que tem valor, em ordem fixa: a confirmação do que acabou de ser salvo aqui não é novidade.
  const limpo = (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().filter((c) => v[c] || v[c] === false).map((c) => [c, v[c]])) : v);
  const retrato = () => JSON.stringify([estado.livros, partes(), estado.tempos, lixeira().map((l) => l.id)], limpo);
  const lixeira = () => [...brutos.values()].filter((l) => l.excluidoEm).sort((a, b) => b.excluidoEm.toMillis() - a.excluidoEm.toMillis());
  const chegou = () => recebido.livros && recebido.ajustes;
  const sincronizado = () => chegou() && !recebido.livros.fromCache && !recebido.ajustes.fromCache;
  // A página só abre com os dados do servidor. Sem internet, o Firestore avisa com uma lista vazia, que não é o planner.
  function mostrar(mudou) {
    if (!chegou()) return;
    if (fase === 'pronto') { if (mudou) { redesenhar(); anotar(); } else situar(); return; }
    if (sincronizado()) { mudarFase('pronto'); anotar(); reenviar(); } else if (fase !== 'semContato' && !navigator.onLine) mudarFase('semContato');
  }

  /* ---------- gravação ---------- */
  const agora = serverTimestamp;
  // Se a conexão cair, o envio continua tentando enquanto a página estiver aberta. Se as regras recusarem, o Firestore desfaz a mudança.
  function enviar(lote, aviso) {
    if (aviso) avisar(navigator.onLine ? aviso : 'Sem internet. Deixe a página aberta até a conexão voltar.');
    lote.commit().then(() => { recusado = false; }, (e) => { console.error(e); recusado = true; avisar('O banco não aceitou essa mudança, e ela foi desfeita.'); }).finally(situar);
  }
  function salvarLivro(l) {
    const lote = writeBatch(db), antiga = idDaCapa(brutos.get(l.id)?.capa);
    if (l.capa.startsWith('data:')) {
      const id = doc(collection(db, 'capas')).id;
      guardarCapa(id, l.capa); lote.set(refDaCapa(id), { imagem: l.capa, atualizadoEm: agora() }); l.capa = capaEnviada(id);
    }
    if (antiga && antiga !== idDaCapa(l.capa)) lote.delete(refDaCapa(antiga));
    const { titulo, autor, inicio, termino, genero, formato, nota, capa } = l;
    lote.set(meu('livros', l.id), { titulo, autor, inicio, termino, genero, formato, nota, favorito: !!l.favorito, capa, ...opcionais(l), atualizadoEm: agora(), excluidoEm: null });
    enviar(lote);
  }
  const marcarExcluido = (id, quando) => enviar(writeBatch(db).update(meu('livros', id), { excluidoEm: quando, atualizadoEm: agora() }));
  function apagarLivro(id) {
    const lote = writeBatch(db).delete(meu('livros', id)), imagem = idDaCapa(brutos.get(id)?.capa);
    if (imagem) lote.delete(refDaCapa(imagem));
    enviar(lote);
  }
  /* O que o relógio da Leitura marcou fica em ajustes, um documento por ano, e também neste aparelho até o banco confirmar:
     quem termina de ler costuma apagar a tela logo em seguida, às vezes antes de o envio sair. */
  const ESPERA = 'bookie-leituras-a-enviar';
  const naEspera = () => { try { return JSON.parse(localStorage.getItem(ESPERA)) || {}; } catch { return {}; } };
  const aEnviar = (uid = conta?.uid) => temposValidos(naEspera()[uid]);
  function esperar(lista, uid = conta.uid) { try { const { [uid]: _, ...resto } = naEspera(); localStorage.setItem(ESPERA, JSON.stringify(lista.length ? { ...resto, [uid]: lista } : resto)); } catch { /* sem espaço: vale só o envio */ } }
  function porNosTempos(lote, lista, mudar) { for (const ano of new Set(lista.map((t) => t.dia.slice(0, 4)))) lote.set(meu('ajustes', `tempos${ano}`), { itens: mudar(...lista.filter((t) => t.dia.startsWith(ano))), atualizadoEm: agora() }, { merge: true }); return lote; }
  function enviarTempos(lista) {
    const { uid } = conta, ids = new Set(lista.map((t) => t.id));
    porNosTempos(writeBatch(db), lista, arrayUnion).commit().then(() => esperar(aEnviar(uid).filter((t) => !ids.has(t.id)), uid), (e) => { console.error(e); avisar('O banco ainda não aceitou esta leitura. Ela ficou guardada neste aparelho e será enviada de novo.'); }).finally(situar);
  }
  function salvarTempo(t) { esperar([...aEnviar(), t]); estado.tempos = temposValidos([...estado.tempos, t]); enviarTempos([t]); }
  function apagarTempo(t) { esperar(aEnviar().filter((x) => x.id !== t.id)); estado.tempos = estado.tempos.filter((x) => x.id !== t.id); enviar(porNosTempos(writeBatch(db), [t], arrayRemove)); }
  /** Na abertura, manda o que não chegou da outra vez. A página do livro vai junto, se ninguém mexeu nela depois. */
  function reenviar() {
    const lista = aEnviar(); if (!lista.length) return;
    enviarTempos(lista);
    lista.forEach((t) => { const l = estado.livros.find((x) => x.id === t.livro); if (l?.inicio && !l.termino && (l.pagina || 0) === t.de && t.ate > t.de) { l.pagina = t.ate; salvarLivro(l); } });
    desenhar();
  }
  // Personalizar, metas, listas e os blocos do Início vão para o banco a cada mudança. O valor de antes fica guardado para Desfazer.
  let mudancas = [];
  function salvarAjustes(lembrar) {
    const r = rascunho(); if (!r) return false;
    const lote = writeBatch(db), tudo = partes();
    if (lembrar) mudancas.push(Object.fromEntries(Object.entries(r).map(([k, campos]) => [k, Object.fromEntries(Object.keys(campos).map((f) => [f, ultima[k][f]]))])));
    // Na primeira vez a parte vai inteira; depois, só o que mudou.
    Object.keys(r).forEach((k) => (noBanco[k] ? lote.set(meu('ajustes', k), { ...r[k], atualizadoEm: agora() }, { mergeFields: [...Object.keys(r[k]), 'atualizadoEm'] }) : lote.set(meu('ajustes', k), { ...tudo[k], atualizadoEm: agora() })));
    ultima = tudo; enviar(lote); return true;
  }
  /** Volta a última mudança feita nesta tela. */
  function desfazer() {
    const antes = mudancas.pop(); if (!antes) return false;
    const imagens = imagensDoPerfil(estado.config.perfil);
    aplicar(juntar(ultima, antes)); salvarAjustes(false);
    const ficam = imagensDoPerfil(estado.config.perfil); apagarImagens(imagens.filter((c) => !ficam.includes(c)));
    return true;
  }
  function apagarImagens(lista) {
    if (!lista.length) return;
    const lote = writeBatch(db); lista.forEach((c) => lote.delete(refDaCapa(idDaCapa(c)))); enviar(lote);
  }
  // As imagens trocadas nesta visita ficam guardadas, para Desfazer; as de visitas anteriores são apagadas aqui.
  const trocadas = new Set();
  function guardarPerfil(novo) {
    const velho = estado.config.perfil, p = { ...novo }, lote = writeBatch(db);
    ['capa', 'foto'].filter((k) => p[k].startsWith('data:')).forEach((k) => {
      const id = doc(collection(db, 'capas')).id;
      guardarCapa(id, p[k]); lote.set(refDaCapa(id), { imagem: p[k], atualizadoEm: agora() }); p[k] = capaEnviada(id);
    });
    if (p.capa !== velho?.capa || p.foto !== (velho?.foto || '')) enviar(lote);
    const sobram = imagensDoPerfil(velho).filter((c) => c !== p.capa && c !== p.foto);
    sobram.filter((c) => !velho.antes.includes(c)).forEach((c) => trocadas.add(c));
    apagarImagens(sobram.filter((c) => !trocadas.has(c)));
    estado.config.perfil = perfilValido({ ...p, antes: sobram.filter((c) => trocadas.has(c)) }); desenhar();
  }
  /** Colocar livros na meta aumenta o número guardado, se ele ficar pequeno. Devolve o número novo, ou 0. */
  function aumentarMeta(ano) {
    const n = metaMaior(ano); if (n) { estado.config.metas[ano] = n; salvarAjustes(false); }
    return n;
  }

  // Números e último acesso para a administração: na abertura e quando os livros mudam. Se falhar, a pessoa não precisa saber.
  let anotado = '', relogioAnotar;
  function anotar() {
    clearTimeout(relogioAnotar);
    relogioAnotar = setTimeout(() => {
      if (fase !== 'pronto' || saindo) return;
      const n = numeros(), texto = JSON.stringify(n);
      if (texto === anotado) return;
      anotado = texto; setDoc(doc(db, 'resumos', conta.email), { ...n, ultimoAcesso: agora() }).catch((e) => { anotado = ''; console.error(e); });
    }, 1500);
  }
  async function exportar() {
    const dia = (t) => t?.toDate?.().toISOString() ?? null, capas = await getDocsFromServer(collection(db, 'usuarios', conta.uid, 'capas'));
    return {
      site: 'Bookie', versao: 1, exportadoEm: new Date().toISOString(),
      livros: [...brutos.values()].map((l) => ({ ...l, atualizadoEm: dia(l.atualizadoEm), excluidoEm: dia(l.excluidoEm) })),
      capas: Object.fromEntries(capas.docs.map((d) => [d.id, d.data().imagem])), ajustes: ultima, tempos: estado.tempos,
    };
  }

  /* ---------- situação ---------- */
  function situacao() {
    if (!navigator.onLine) return 'internet';
    if (recusado) return 'recusado';
    if (recebido.livros?.hasPendingWrites || recebido.ajustes?.hasPendingWrites) return 'salvando';
    return sincronizado() ? 'salvo' : 'atualizando';
  }
  function situar() {
    const s = situacao(), b = $('#situacao');
    // Com tudo salvo, não há o que dizer.
    b.hidden = !conta?.temPlanner || !['salvando', 'internet', 'recusado'].includes(s); b.dataset.estado = ['internet', 'recusado'].includes(s) ? 'erro' : s;
    b.innerHTML = `<i></i><span>${SITUACOES[s]}</span>`; b.setAttribute('aria-label', `Dados: ${SITUACOES[s]}`);
    const quadro = $('#quadro-dados'); if (quadro) quadro.innerHTML = resumo();
  }
  function observar() {
    // Arrumando o Início, o botão Desfazer já está na barra do alto.
    if (fase === 'pronto' && salvarAjustes(true) && !ui.editarHome) avisar(navigator.onLine ? 'Salvo.' : 'Sem internet. Deixe a página aberta até a conexão voltar.', ['Desfazer', desfazerAjuste]);
    situar();
  }
  const falta = () => recebido.livros?.hasPendingWrites || recebido.ajustes?.hasPendingWrites;
  const resumo = () => `<p class="situacao-linha"><strong>${SITUACOES[situacao()]}</strong></p>${falta() && !navigator.onLine ? '<p class="suave">Há mudanças esperando a internet voltar. Não feche a página.</p>' : ''}`;

  /* ---------- saída ---------- */
  async function sair() {
    if (conta && !await (falta() ? confirmar('Sair sem salvar?', 'Há mudanças que ainda não foram salvas no banco e serão perdidas.', 'Sair mesmo assim') : confirmar('Sair neste aparelho?', 'Seus dados continuam guardados.', 'Sair'))) return;
    saindo = true; pararDeOuvir();
    await signOut(auth);
    // replaceState não redesenha a tela, o que gravaria de novo as cores de quem saiu.
    localStorage.removeItem('bookie-aparencia'); history.replaceState(null, '', '#/entrar'); location.reload();
  }

  addEventListener('online', () => situar());
  addEventListener('offline', () => situar());
  addEventListener('beforeunload', (e) => { if (rascunho() || falta()) e.preventDefault(); });

  return {
    abrir, entrar, sair, fase: () => fase, motivo: () => motivo, negado: () => negado, conta: () => conta, resumo, salvou: (parte) => !!noBanco[parte], guardados: () => brutos, padrao: () => structuredClone(PADRAO),
    ativarPlanner: () => updateDoc(doc(db, 'acessos', conta.email), { temPlanner: true }),
    salvarLivro, salvarTempo, apagarTempo, guardarPerfil, apagarLivro, excluirLivro: (id) => marcarExcluido(id, agora()), restaurarLivro: (id) => marcarExcluido(id, null),
    lixeira,
    // observar roda a cada mudança de tela e grava o que mudou nos ajustes.
    observar, aumentarMeta, desfazer, podeDesfazer: () => !!mudancas.length, esquecerMudancas: () => { mudancas = []; }, exportar,
  };
})();
