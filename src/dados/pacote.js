// Prepara livros vindos de fora (planilha ou cópia exportada) para o formato do banco, grava e confere.
import { arrayUnion, collection, doc, getDocsFromServer, serverTimestamp, setDoc, Timestamp, writeBatch } from 'firebase/firestore';
import { CANTOS, CORES, corValida, FONTES, TEMAS } from '../aparencia.js';
import { reduzir } from '../formulario.js';
import { Banco } from './banco.js';
import { opcionais } from '../util.js';
import { capaEnviada, idDaCapa } from './capas.js';
import { anosSemMeta, anosValidos, citacoes, homeValida, imagensDoPerfil, listasValidas, mesesProprios, mesesValidos, nomeDoCacto, opcoes, perfilValido, temposValidos, texto } from './conferencia.js';
import { NOME_DO_CACTO, estado } from './estado.js';
import { auth, db } from './firebase.js';
import { casarCapas } from './so-capas.js';

const DATA = /^[12]\d{3}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, IMAGEM = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const resumir = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].slice(0, 16).map((x) => x.toString(16).padStart(2, '0')).join('');
// Imagem em outro formato ou grande demais é refeita; se não abrir, fica de fora.
const imagem = async (v, transparente) => {
  if (!/^data:image\//.test(v || '')) return '';
  if (!IMAGEM.test(v) || v.length > 60000) return reduzir(v, transparente ? 400 : 300, transparente).catch(() => '');
  const i = new Image(); i.src = v;
  return i.decode().then(() => v, () => '');
};

// Importar por cima não apaga o histórico, as anotações nem as páginas que o arquivo não traz.
const PROPRIOS = ['leituras', 'anotacoes', 'paginas', 'quando'];
const jaTem = (id) => { const l = Banco.guardados().get(id) || {}; return Object.fromEntries(PROPRIOS.map((k) => [k, l[k]])); };
const temValor = (l) => Object.fromEntries([...PROPRIOS, 'pagina'].filter((k) => l[k]).map((k) => [k, l[k]]));
/** Livros prontos para gravar, imagens das capas e o que não deu para trazer. */
async function prepararLivros(origem, capas = {}, comQuero = false) {
  const p = { livros: new Map(), capas: {}, fora: [], ajustes: null, tempos: [], avisos: { datas: 0, capas: 0 } };
  for (const l of origem) {
    const titulo = texto(l.titulo, 500), termino = DATA.test(l.termino) ? l.termino : '';
    let inicio = DATA.test(l.inicio) ? l.inicio : termino;
    // Numa cópia do Bookie, datas vazias querem dizer Quero ler. Na planilha, são um erro de preenchimento.
    const quer = comQuero && l.inicio === '' && l.termino === '';
    if (!titulo || (!inicio && !quer)) { p.fora.push(titulo || 'Livro sem título'); continue; }
    if (termino && inicio > termino) { inicio = termino; p.avisos.datas++; }
    // O ID continua o mesmo: importar de novo atualiza o livro, em vez de repetir.
    const id = /^[A-Za-z0-9][\w-]{0,99}$/.test(l.id ?? '') && !p.livros.has(l.id) ? l.id : `i${await resumir(JSON.stringify([l.id, titulo, l.autor, inicio, termino]))}`;
    let capa = '';
    const enviada = idDaCapa(l.capa), bruta = enviada ? capas[enviada] : String(l.capa || '');
    if (/^https:\/\/./.test(bruta) && bruta.length <= 1000) capa = bruta;
    else if (bruta || enviada) {
      const dados = await imagem(bruta);
      if (dados) { const c = await resumir(id + dados); p.capas[c] = dados; capa = capaEnviada(c); } else p.avisos.capas++;
    }
    const excluido = Date.parse(l.excluidoEm);
    p.livros.set(id, {
      titulo, autor: texto(l.autor, 500), inicio, termino, genero: texto(l.genero, 100), formato: texto(l.formato, 100),
      nota: quer ? 0 : Math.min(5, Math.max(0, Math.round(Number(l.nota) * 2) / 2 || 0)), favorito: !!l.favorito, capa, ...opcionais({ ...jaTem(id), ...temValor(l), inicio, termino }), excluidoEm: Number.isNaN(excluido) ? null : Timestamp.fromMillis(excluido),
    });
  }
  return p;
}

/** O perfil que veio na cópia, com as imagens dele. Um arquivo sem perfil não apaga o que já existe. */
async function perfilDaCopia(p, veio, capas) {
  const tem = estado.config.perfil, novo = perfilValido(veio); p.imagensPerfil = {};
  if (!novo) return tem ? { perfil: structuredClone(tem) } : {};
  for (const [k, vazio] of [['capa', 'estante'], ['foto', '']]) {
    const id = idDaCapa(novo[k]); if (!id) continue;
    const dados = await imagem(capas?.[id]);
    if (dados) { const c = await resumir(`perfil${dados}`); p.imagensPerfil[c] = dados; novo[k] = capaEnviada(c); } else novo[k] = vazio;
  }
  novo.antes = imagensDoPerfil(tem).filter((c) => c !== novo.capa && c !== novo.foto);
  return { perfil: novo };
}
/** O nome do cacto que veio na cópia. Sem ele, fica o de agora. */
function cactoDaCopia(veio) { const cacto = nomeDoCacto(veio || estado.config.cacto); return cacto === NOME_DO_CACTO ? {} : { cacto }; }
/** O que veio da planilha: configurações em texto, do jeito que o script guarda. */
export async function daPlanilha(d) {
  const p = await prepararLivros(d.livros), g = d.config || {}, padrao = Banco.padrao(), tem = (lista, v, k) => (Object.hasOwn(lista, v) ? v : padrao.aparencia[k]);
  const propria = await imagem(g.mascoteImagem, true), cores = String(g.coresMeses ?? '').split(','), anos = anosValidos(d.metas);
  let home = padrao.aparencia.home;
  try {
    const h = JSON.parse(g.home);
    // Páginas arrumadas antes de o card com o nome existir passam a mostrá-lo; quem o ocultou tem a marca 'oculta'.
    if (!h.some(([b]) => b === 'pessoa')) h.unshift(['pessoa', 'inteira']);
    home = homeValida(h.map(([bloco, largura]) => ({ bloco, largura })));
  } catch { /* nunca arrumou a página */ }
  p.ajustes = {
    aparencia: {
      nome: texto(g.nome, 40) || padrao.aparencia.nome, mascote: ['Gato', 'Coruja', 'Fantasma'].includes(g.mascote) || (g.mascote === 'Meu mascote' && propria) ? g.mascote : 'Leitora', // a inicial do site antigo
      mascoteImagem: propria, fala: texto(g.fala, 90), tema: tem(TEMAS, g.tema, 'tema'), fonte: tem(FONTES, g.fonte, 'fonte'), cantos: tem(CANTOS, g.cantos, 'cantos'),
      cores: { ...Object.fromEntries(String(g.cores ?? '').split(',').map((x) => x.trim().split(':')).filter(([k, v]) => Object.hasOwn(CORES, k) && corValida(v))), ...await perfilDaCopia(p), ...cactoDaCopia() },
      coresMeses: mesesValidos(cores, padrao.aparencia.coresMeses), home,
    },
    metas: { anos, semMeta: anosSemMeta(String(g.semMeta ?? '').split(','), anos) },
    listas: { generos: opcoes(d.listas.generos, padrao.listas.generos), formatos: opcoes(d.listas.formatos, padrao.listas.formatos) },
    citacoes: citacoes(d.citacoes),
  };
  return p;
}
/** Uma cópia feita em Exportar meus dados. */
export async function daCopia(t) {
  let d; try { d = JSON.parse(t); } catch { d = null; }
  if (d?.site !== 'Bookie' || d.versao !== 1 || !Array.isArray(d.livros)) throw new Error('Este arquivo não é uma cópia do Bookie.');
  d.livros = d.livros.filter((l) => l && typeof l === 'object');
  if (d.soCapas) {
    const c = casarCapas([...Banco.guardados().values()].filter((l) => !l.excluidoEm), d.livros), vazia = (x) => !x.livro.capa, nova = (x) => x.livro.capa !== x.capa;
    const p = { completar: true, livros: new Map(), capas: {}, fora: [], ajustes: null, soCapas: { vazias: c.certas.filter(vazia), trocas: c.certas.filter((x) => !vazia(x) && nova(x)), parecidas: c.parecidas.filter(vazia), sem: c.sem.filter((l) => !l.capa) } };
    if (!p.soCapas.vazias.length && !p.soCapas.trocas.length && !p.soCapas.parecidas.length) throw new Error('Nenhuma capa deste arquivo serve para os livros desta conta, ou elas já estão no lugar.');
    return p;
  }
  const p = await prepararLivros(d.livros, d.capas || {}, true);
  // Um arquivo para completar não cria nem troca nada: só preenche o que está vazio nos livros que já existem.
  // Livro que ficou sem data nenhuma recebe de volta, no histórico, a leitura que o arquivo traz.
  if (d.completar) {
    p.completar = true; p.capas = {}; p.fora = []; p.avisos = { datas: 0, capas: 0 };
    p.livros = new Map([...p.livros].flatMap(([id, novo]) => {
      const { id: _, atualizadoEm, ...tem } = Banco.guardados().get(id) || {}, falta = Object.fromEntries(['paginas', 'anotacoes'].filter((k) => novo[k] && !tem[k]).map((k) => [k, novo[k]]));
      if (!tem.inicio && !tem.leituras && novo.termino) falta.leituras = [{ inicio: novo.inicio, termino: novo.termino, nota: novo.nota }];
      return tem.titulo && !tem.excluidoEm && Object.keys(falta).length ? [[id, { ...tem, ...falta }]] : [];
    }));
    if (!p.livros.size) throw new Error('Não há nada para completar: os livros deste arquivo não estão na estante ou já estão preenchidos.');
    return p;
  }
  // O tempo de leitura vem com os livros. O que já está aqui não se repete.
  p.tempos = temposValidos(d.tempos).filter((t) => p.livros.has(t.livro) && !estado.tempos.some((x) => x.id === t.id));
  const padrao = Banco.padrao(), a = d.ajustes;
  if (a) {
    const doTipo = (parte) => Object.fromEntries(Object.entries(padrao[parte]).map(([k, v]) => [k, typeof a[parte]?.[k] === typeof v && Array.isArray(a[parte][k]) === Array.isArray(v) ? a[parte][k] : v]));
    const v = doTipo('aparencia'), m = doTipo('metas'), l = doTipo('listas'), anos = anosValidos(m.anos);
    p.ajustes = {
      aparencia: {
        nome: texto(v.nome, 40) || padrao.aparencia.nome, mascote: texto(v.mascote, 40), mascoteImagem: await imagem(v.mascoteImagem, true), fala: texto(v.fala, 90),
        tema: texto(v.tema, 30), fonte: texto(v.fonte, 30), cantos: texto(v.cantos, 30), cores: { ...Object.fromEntries(Object.entries(v.cores).filter(([k, c]) => Object.hasOwn(CORES, k) && corValida(c))), ...(mesesProprios(v.cores) && { meses: mesesProprios(v.cores) }), ...await perfilDaCopia(p, v.cores.perfil, d.capas), ...cactoDaCopia(v.cores.cacto) },
        coresMeses: mesesValidos(v.coresMeses, padrao.aparencia.coresMeses), home: homeValida(v.home),
      },
      metas: { anos, semMeta: anosSemMeta(m.semMeta, anos) },
      listas: { generos: opcoes(l.generos, padrao.listas.generos), formatos: opcoes(l.formatos, padrao.listas.formatos) },
      citacoes: citacoes(doTipo('citacoes').itens),
      // Uma cópia feita antes de existirem as listas não apaga as de agora.
      ...(a.minhasListas && { minhasListas: { itens: listasValidas(doTipo('minhasListas').itens) } }),
    };
  }
  return p;
}

/** Põe no pacote os livros escolhidos, iguais ao que estão no banco, só com a capa nova. */
export const comCapas = (p, escolhidos) => { p.livros = new Map(escolhidos.flatMap(({ livro, capa }) => { const { id, atualizadoEm, ...l } = Banco.guardados().get(livro.id) || {}; return l.titulo && !l.excluidoEm ? [[livro.id, { ...l, capa }]] : []; })); };

/* ---------- gravação ---------- */
const minha = (...caminho) => ['usuarios', auth.currentUser.uid, ...caminho];
/** Livros que já estão no planner e não vieram no pacote. */
export const sobrando = (p) => (p.completar ? [] : [...Banco.guardados().values()].filter((l) => !l.excluidoEm && !p.livros.has(l.id)));
export async function gravar(p, { ajustes, tirar }, andou) {
  const agora = serverTimestamp, grupos = [];
  for (const [id, l] of p.livros) {
    const nova = idDaCapa(l.capa), antiga = idDaCapa(Banco.guardados().get(id)?.capa), g = [];
    if (nova && p.capas[nova]) g.push((b) => b.set(doc(db, ...minha('capas', nova)), { imagem: p.capas[nova], atualizadoEm: agora() }));
    if (antiga && antiga !== nova) g.push((b) => b.delete(doc(db, ...minha('capas', antiga))));
    g.push((b) => b.set(doc(db, ...minha('livros', id)), { ...l, atualizadoEm: agora() }));
    grupos.push(g);
  }
  if (tirar) sobrando(p).forEach((l) => grupos.push([(b) => b.update(doc(db, ...minha('livros', l.id)), { excluidoEm: agora(), atualizadoEm: agora() })]));
  // Lotes pequenos: se a conexão cair no meio, o que já foi continua lá, e importar de novo completa.
  for (let i = 0; i < grupos.length; i += 20) {
    const lote = writeBatch(db);
    grupos.slice(i, i + 20).flat().forEach((f) => f(lote));
    await lote.commit(); andou(Math.min(i + 20, grupos.length), grupos.length);
  }
  await Promise.all([...new Set((p.tempos || []).map((t) => t.dia.slice(0, 4)))].map((ano) => setDoc(doc(db, ...minha('ajustes', `tempos${ano}`)), { itens: arrayUnion(...p.tempos.filter((t) => t.dia.startsWith(ano))), atualizadoEm: agora() }, { merge: true })));
  if (ajustes && p.ajustes) await Promise.all(Object.entries(p.imagensPerfil).map(([id, dados]) => setDoc(doc(db, ...minha('capas', id)), { imagem: dados, atualizadoEm: agora() })));
  if (ajustes && p.ajustes) await Promise.all(Object.entries(p.ajustes).map(([k, v]) => setDoc(doc(db, ...minha('ajustes', k)), { ...v, atualizadoEm: agora() })));
}
const ordenar = (v) => (v instanceof Timestamp ? v.toMillis() : Array.isArray(v) ? v.map(ordenar) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, ordenar(v[k])])) : v);
const igual = (a, b) => JSON.stringify(ordenar(a)) === JSON.stringify(ordenar(b));
/** Lê tudo de volta do servidor e devolve o nome do que não ficou igual. */
export async function conferir(p, { ajustes }) {
  const [livros, capas, partes] = await Promise.all(['livros', 'capas', 'ajustes'].map(async (c) => new Map((await getDocsFromServer(collection(db, ...minha(c)))).docs.map((d) => { const { atualizadoEm, ...dados } = d.data(); return [d.id, dados]; }))));
  return [
    ...[...p.livros].filter(([id, l]) => !igual(l, livros.get(id)) || (p.capas[idDaCapa(l.capa)] && capas.get(idDaCapa(l.capa))?.imagem !== p.capas[idDaCapa(l.capa)])).map(([, l]) => l.titulo),
    ...(p.tempos?.some((t) => !partes.get(`tempos${t.dia.slice(0, 4)}`)?.itens.some((x) => igual(x, t))) ? ['Tempo de leitura'] : []),
    ...(ajustes && p.ajustes && Object.entries(p.imagensPerfil).some(([id, dados]) => capas.get(id)?.imagem !== dados) ? ['Imagens do perfil'] : []),
    ...(ajustes && p.ajustes ? Object.keys(p.ajustes).filter((k) => !igual(p.ajustes[k], partes.get(k))).map((k) => `Ajustes: ${k}`) : []),
  ];
}
