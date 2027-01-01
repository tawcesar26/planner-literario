// Testa firestore.rules no emulador: quem pode ler e gravar o quê. Rode com: npm run testar:regras
import { readFileSync } from 'node:fs';
import { after, before, beforeEach, describe, test } from 'node:test';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc, setLogLevel, Timestamp, updateDoc, writeBatch } from 'firebase/firestore';

setLogLevel('silent'); // as recusas são esperadas
let amb;
const ANTES = Timestamp.fromDate(new Date('2026-01-01T12:00:00Z'));
const agora = serverTimestamp;

// Pessoas do teste. Os endereços são fictícios.
const PESSOAS = {
  adm: { nome: 'Adm', papel: 'admin', temPlanner: false, situacao: 'ativo', criadoEm: ANTES },
  adm2: { nome: 'Adm com planner', papel: 'admin', temPlanner: true, situacao: 'ativo', criadoEm: ANTES },
  ana: { nome: 'Ana', papel: 'leitor', temPlanner: true, situacao: 'ativo', criadoEm: ANTES },
  bia: { nome: 'Bia', papel: 'leitor', temPlanner: true, situacao: 'ativo', criadoEm: ANTES },
  suspensa: { nome: 'Suspensa', papel: 'leitor', temPlanner: true, situacao: 'suspenso', criadoEm: ANTES },
  admSuspenso: { nome: 'Adm suspenso', papel: 'admin', temPlanner: true, situacao: 'suspenso', criadoEm: ANTES },
};
const email = (p) => `${p.toLowerCase()}@exemplo.com`;
const entrar = (p, mudar = {}) => amb.authenticatedContext(p, { email: email(p), email_verified: true, firebase: { sign_in_provider: 'google.com' }, ...mudar }).firestore();
const semConta = () => amb.unauthenticatedContext().firestore();

const livro = (mudar = {}) => ({ titulo: 'Dom Casmurro', autor: 'Machado de Assis', inicio: '2026-12-01', termino: '2026-12-10', genero: 'Romance', formato: 'Físico', nota: 4.5, favorito: false, capa: '', atualizadoEm: agora(), excluidoEm: null, ...mudar });
const PNG = 'data:image/png;base64,iVBORw0KGgo=';
const ajustes = {
  aparencia: (m = {}) => ({ nome: 'Planner Literário', mascote: 'Gato', mascoteImagem: '', fala: '', tema: 'ameixa', cores: { cor: '#112233' }, fonte: 'classica', cantos: 'redondos', coresMeses: Array(12).fill('#67c1ff'), home: [{ bloco: 'pessoa', largura: 'inteira' }], atualizadoEm: agora(), ...m }),
  metas: (m = {}) => ({ anos: { 2026: 30 }, semMeta: [2020], atualizadoEm: agora(), ...m }),
  listas: (m = {}) => ({ generos: ['Romance'], formatos: ['Físico'], atualizadoEm: agora(), ...m }),
  citacoes: (m = {}) => ({ itens: [{ texto: 'Uma frase', fonte: 'Alguém' }], atualizadoEm: agora(), ...m }),
  minhasListas: (m = {}) => ({ itens: [{ id: 'a1', nome: 'Top 10', descricao: '', livros: ['l1', 'l2'] }], atualizadoEm: agora(), ...m }),
  tempos2027: (m = {}) => ({ itens: [{ id: 't1', livro: 'l1', dia: '2027-01-02', minutos: 34, de: 96, ate: 114 }], atualizadoEm: agora(), ...m }),
};
const resumo = (m = {}) => ({ livros: 331, lendo: 2, media: 4.2, porAno: { 2026: 40 }, revisar: { autor: 1 }, ultimoAcesso: agora(), ...m });
const acesso = (m = {}) => ({ nome: 'Nova', papel: 'leitor', temPlanner: true, situacao: 'ativo', criadoEm: agora(), ...m });
const sem = (o, k) => { const c = { ...o }; delete c[k]; return c; };

before(async () => {
  amb = await initializeTestEnvironment({ projectId: 'demo-bookie', firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8') } });
});
after(() => amb.cleanup());
beforeEach(async () => {
  await amb.clearFirestore();
  await amb.withSecurityRulesDisabled(async (c) => {
    const db = c.firestore();
    for (const [p, dados] of Object.entries(PESSOAS)) {
      await setDoc(doc(db, 'acessos', email(p)), dados);
      await setDoc(doc(db, 'usuarios', p, 'livros', 'l1'), livro());
      await setDoc(doc(db, 'usuarios', p, 'capas', 'l1'), { imagem: PNG, atualizadoEm: ANTES });
      await setDoc(doc(db, 'usuarios', p, 'ajustes', 'metas'), ajustes.metas());
      await setDoc(doc(db, 'resumos', email(p)), resumo());
    }
    await setDoc(doc(db, 'usuarios', 'estranha', 'livros', 'l1'), livro());
  });
});

// Tenta ler e gravar tudo o que é de uma pessoa; todas as tentativas precisam ter o mesmo resultado.
async function mexerEmTudo(db, uid, esperado) {
  for (const parte of ['livros', 'capas', 'ajustes']) await esperado(getDocs(collection(db, 'usuarios', uid, parte)));
  await esperado(getDoc(doc(db, 'usuarios', uid, 'livros', 'l1')));
  await esperado(setDoc(doc(db, 'usuarios', uid, 'livros', 'l2'), livro()));
  await esperado(updateDoc(doc(db, 'usuarios', uid, 'livros', 'l1'), { nota: 5, atualizadoEm: agora() }));
  await esperado(setDoc(doc(db, 'usuarios', uid, 'capas', 'l2'), { imagem: PNG, atualizadoEm: agora() }));
  await esperado(setDoc(doc(db, 'usuarios', uid, 'ajustes', 'listas'), ajustes.listas()));
  await esperado(deleteDoc(doc(db, 'usuarios', uid, 'capas', 'l1')));
  await esperado(deleteDoc(doc(db, 'usuarios', uid, 'ajustes', 'metas')));
  await esperado(deleteDoc(doc(db, 'usuarios', uid, 'livros', 'l1')));
}

describe('separação entre as pessoas', () => {
  test('cada leitora mexe nos próprios dados', () => mexerEmTudo(entrar('ana'), 'ana', assertSucceeds));
  test('uma leitora não chega nos dados da outra', () => mexerEmTudo(entrar('ana'), 'bia', assertFails));
  test('o administrador não chega nos dados de uma leitora', () => mexerEmTudo(entrar('adm'), 'ana', assertFails));
  test('o administrador com planner mexe no próprio, e só nele', async () => {
    await mexerEmTudo(entrar('adm2'), 'adm2', assertSucceeds);
    await mexerEmTudo(entrar('adm2'), 'ana', assertFails);
  });
  test('o administrador sem planner não grava livros', () => mexerEmTudo(entrar('adm'), 'adm', assertFails));
});

describe('quem não pode entrar', () => {
  test('sem conta', async () => {
    await mexerEmTudo(semConta(), 'ana', assertFails);
    await assertFails(getDoc(doc(semConta(), 'acessos', email('ana'))));
    await assertFails(getDocs(collection(semConta(), 'acessos')));
    await assertFails(getDocs(collection(semConta(), 'resumos')));
  });
  test('conta Google que não foi liberada', async () => {
    const db = entrar('estranha');
    await mexerEmTudo(db, 'estranha', assertFails);
    await assertFails(setDoc(doc(db, 'acessos', email('estranha')), acesso()));
    await assertFails(setDoc(doc(db, 'resumos', email('estranha')), resumo()));
    // Pode perguntar pelo próprio cadastro, para o site dizer que falta a liberação.
    await assertSucceeds(getDoc(doc(db, 'acessos', email('estranha'))));
  });
  test('leitora suspensa', async () => {
    const db = entrar('suspensa');
    await mexerEmTudo(db, 'suspensa', assertFails);
    await assertFails(setDoc(doc(db, 'resumos', email('suspensa')), resumo()));
    await assertFails(updateDoc(doc(db, 'acessos', email('suspensa')), { situacao: 'ativo' }));
    await assertSucceeds(getDoc(doc(db, 'acessos', email('suspensa'))));
  });
  test('administrador suspenso', async () => {
    const db = entrar('admSuspenso');
    await assertFails(getDocs(collection(db, 'acessos')));
    await assertFails(getDocs(collection(db, 'resumos')));
    await assertFails(updateDoc(doc(db, 'acessos', email('admSuspenso')), { situacao: 'ativo' }));
  });
  test('e-mail liberado, mas não confirmado ou de outro tipo de entrada', async () => {
    await mexerEmTudo(entrar('ana', { email_verified: false }), 'ana', assertFails);
    await mexerEmTudo(entrar('ana', { firebase: { sign_in_provider: 'password' } }), 'ana', assertFails);
    await assertFails(getDocs(collection(entrar('adm', { email_verified: false }), 'acessos')));
  });
  test('maiúsculas no e-mail da conta não impedem a entrada', () => mexerEmTudo(entrar('ana', { email: 'Ana@Exemplo.com' }), 'ana', assertSucceeds));
});

describe('acessos', () => {
  test('só o administrador vê a lista', async () => {
    await assertSucceeds(getDocs(collection(entrar('adm'), 'acessos')));
    await assertFails(getDocs(collection(entrar('ana'), 'acessos')));
    await assertFails(getDoc(doc(entrar('ana'), 'acessos', email('bia'))));
    await assertSucceeds(getDoc(doc(entrar('ana'), 'acessos', email('ana'))));
  });
  test('só o administrador libera, muda e exclui', async () => {
    const nova = (db) => doc(db, 'acessos', 'nova@exemplo.com');
    const ana = entrar('ana'), adm = entrar('adm');
    await assertFails(setDoc(nova(ana), acesso()));
    await assertFails(updateDoc(doc(ana, 'acessos', email('ana')), { papel: 'admin' }));
    await assertFails(updateDoc(doc(ana, 'acessos', email('bia')), { situacao: 'suspenso' }));
    await assertFails(deleteDoc(doc(ana, 'acessos', email('bia'))));
    await assertSucceeds(setDoc(nova(adm), acesso()));
    await assertSucceeds(updateDoc(nova(adm), { situacao: 'suspenso' }));
    await assertSucceeds(updateDoc(nova(adm), { papel: 'admin', situacao: 'ativo' }));
    await assertSucceeds(deleteDoc(nova(adm)));
  });
  test('o administrador não perde o próprio acesso, mas ativa o próprio planner', async () => {
    const eu = doc(entrar('adm'), 'acessos', email('adm'));
    await assertFails(deleteDoc(eu));
    await assertFails(updateDoc(eu, { situacao: 'suspenso' }));
    await assertFails(updateDoc(eu, { papel: 'leitor', temPlanner: true }));
    await assertSucceeds(updateDoc(eu, { temPlanner: true, nome: 'Outro nome' }));
  });
  test('recusa cadastro inválido', async () => {
    const db = entrar('adm'), criar = (id, d) => setDoc(doc(db, 'acessos', id), d);
    for (const id of ['Nova@exemplo.com', 'sem-arroba', 'a b@exemplo.com', 'a@semponto']) await assertFails(criar(id, acesso()));
    for (const m of [{ nome: '' }, { nome: 'x'.repeat(61) }, { papel: 'dono' }, { situacao: 'outra' }, { temPlanner: 'sim' }, { temPlanner: false }, { criadoEm: ANTES }, { extra: 1 }]) await assertFails(criar('nova@exemplo.com', acesso(m)));
    await assertFails(criar('nova@exemplo.com', sem(acesso(), 'papel')));
    await assertFails(updateDoc(doc(db, 'acessos', email('ana')), { criadoEm: agora() }));
  });
});

describe('livros', () => {
  const gravar = (m) => setDoc(doc(entrar('ana'), 'usuarios', 'ana', 'livros', 'novo'), livro(m));
  test('aceita o que o site grava', async () => {
    for (const m of [{}, { termino: '', nota: 0 }, { inicio: '', termino: '', nota: 0 }, { inicio: '', termino: '', nota: 0, quando: '2027' }, { quando: '2026' }, { paginas: 264 }, { inicio: '', termino: '', nota: 0, leituras: [{ inicio: '2025-01-01', termino: '2025-01-09', nota: 4 }] }, { termino: '', nota: 0, paginas: 264, pagina: 264, anotacoes: 'Gostei' }, { termino: '', nota: 0, pagina: 12 }, { termino: '2026-12-01' }, { nota: 5 }, { nota: 0.5 }, { capa: 'https://covers.openlibrary.org/b/id/1-L.jpg?default=false' }, { capa: 'enviada:Ab12' }, { autor: '', genero: '', formato: '' }, { excluidoEm: agora() }, { titulo: '1984' }]) await assertSucceeds(gravar(m));
  });
  test('recusa datas erradas, como o ano com 5 dígitos', async () => {
    for (const m of [{ inicio: '20244-05-01', termino: '' }, { termino: '20266-01-01' }, { inicio: '0202-05-01' }, { inicio: '' }, { inicio: '', termino: '', nota: 4 }, { inicio: null, termino: '', nota: 0 }, { inicio: '2026-13-01', termino: '' }, { inicio: '2026-12-32', termino: '' }, { inicio: '01/12/2026', termino: '' }, { termino: '2026-11-30' }, { termino: null }]) await assertFails(gravar(m));
  });
  test('recusa os outros campos inválidos', async () => {
    for (const m of [{ titulo: '' }, { titulo: 'x'.repeat(501) }, { titulo: 1984 }, { nota: 5.5 }, { nota: -1 }, { nota: 4.2 }, { nota: '5' }, { favorito: 'Sim' }, { capa: 'http://exemplo.com/a.jpg' }, { capa: 'javascript:alert(1)' }, { capa: PNG }, { capa: 'enviada' }, { capa: 'enviada:../x' }, { atualizadoEm: ANTES }, { excluidoEm: 'ontem' }, { extra: 1 }, { quando: '' }, { quando: 2027 }, { quando: '2027-03' }, { quando: 'logo' }, { leituras: [] }, { leituras: 'x' }, { paginas: 0 }, { paginas: 1.5 }, { paginas: '264' }, { paginas: 100, pagina: 101 }, { pagina: 0 }, { anotacoes: '' }, { anotacoes: 'x'.repeat(5001) }]) await assertFails(gravar(m));
    await assertFails(setDoc(doc(entrar('ana'), 'usuarios', 'ana', 'livros', 'novo'), sem(livro(), 'autor')));
    await assertFails(updateDoc(doc(entrar('ana'), 'usuarios', 'ana', 'livros', 'l1'), { nota: 9, atualizadoEm: agora() }));
  });
  test('importa muitos livros e capas de uma vez', async () => {
    const db = entrar('ana'), lote = writeBatch(db);
    for (let i = 0; i < 200; i++) {
      lote.set(doc(db, 'usuarios', 'ana', 'livros', `i${i}`), livro({ capa: `enviada:i${i}` }));
      lote.set(doc(db, 'usuarios', 'ana', 'capas', `i${i}`), { imagem: PNG, atualizadoEm: agora() });
    }
    await assertSucceeds(lote.commit());
  });
});

describe('capas e ajustes', () => {
  const capa = (imagem, m = {}) => setDoc(doc(entrar('ana'), 'usuarios', 'ana', 'capas', 'c'), { imagem, atualizadoEm: agora(), ...m });
  const ajuste = (parte, d) => setDoc(doc(entrar('ana'), 'usuarios', 'ana', 'ajustes', parte), d);
  test('a capa precisa ser uma imagem de tamanho aceitável', async () => {
    await assertSucceeds(capa(`data:image/jpeg;base64,${'A'.repeat(49000)}`));
    for (const x of [`data:image/jpeg;base64,${'A'.repeat(60000)}`, 'data:image/svg+xml;base64,AAAA', 'data:text/html;base64,AAAA', 'https://exemplo.com/a.jpg', '']) await assertFails(capa(x));
    await assertFails(capa(PNG, { extra: 1 }));
  });
  test('aceita as seis partes, e nenhuma outra', async () => {
    for (const [parte, d] of Object.entries(ajustes)) await assertSucceeds(ajuste(parte, d()));
    await assertSucceeds(ajuste('aparencia', ajustes.aparencia({ mascote: 'Meu mascote', mascoteImagem: PNG })));
    for (const parte of ['outra', 'tempos', 'tempos27', 'tempos20270', 'xtempos2027']) await assertFails(ajuste(parte, ajustes.tempos2027()));
  });
  test('recusa ajustes inválidos', async () => {
    const { aparencia, metas, listas, citacoes, minhasListas, tempos2027 } = ajustes;
    for (const [p, d] of [
      ['aparencia', aparencia({ nome: 'x'.repeat(41) })], ['aparencia', aparencia({ mascoteImagem: 'https://exemplo.com/a.png' })], ['aparencia', aparencia({ coresMeses: [] })], ['aparencia', aparencia({ home: 'x' })], ['aparencia', sem(aparencia(), 'tema')],
      ['metas', metas({ anos: [] })], ['metas', metas({ extra: 1 })], ['metas', metas({ atualizadoEm: ANTES })], ['listas', listas({ generos: [] })], ['listas', listas({ formatos: 'Físico' })], ['citacoes', citacoes({ itens: Array(1001).fill({ texto: 'a', fonte: '' }) })], ['citacoes', metas()],
      ['minhasListas', minhasListas({ itens: Array(201).fill({}) })], ['minhasListas', minhasListas({ itens: {} })], ['minhasListas', minhasListas({ extra: 1 })], ['minhasListas', minhasListas({ atualizadoEm: ANTES })],
      ['tempos2027', tempos2027({ itens: Array(4001).fill(1) })], ['tempos2027', tempos2027({ itens: {} })], ['tempos2027', tempos2027({ extra: 1 })], ['tempos2027', tempos2027({ atualizadoEm: ANTES })],
    ]) await assertFails(ajuste(p, d));
  });
});

describe('resumos e o resto', () => {
  test('cada um grava o próprio resumo; só o administrador vê todos', async () => {
    const ana = entrar('ana'), adm = entrar('adm');
    await assertSucceeds(setDoc(doc(ana, 'resumos', email('ana')), resumo()));
    await assertSucceeds(getDoc(doc(ana, 'resumos', email('ana'))));
    await assertFails(setDoc(doc(ana, 'resumos', email('bia')), resumo()));
    await assertFails(getDoc(doc(ana, 'resumos', email('bia'))));
    await assertFails(getDocs(collection(ana, 'resumos')));
    await assertFails(deleteDoc(doc(ana, 'resumos', email('ana'))));
    await assertSucceeds(getDocs(collection(adm, 'resumos')));
    await assertFails(setDoc(doc(adm, 'resumos', email('ana')), resumo()));
    await assertSucceeds(deleteDoc(doc(adm, 'resumos', email('ana'))));
  });
  test('o resumo só aceita números, sem títulos de livros', async () => {
    const gravar = (m) => setDoc(doc(entrar('ana'), 'resumos', email('ana')), resumo(m));
    for (const m of [{ livros: '331' }, { livros: -1 }, { media: 6 }, { titulos: ['Dom Casmurro'] }, { ultimoAcesso: ANTES }]) await assertFails(gravar(m));
  });
  test('qualquer outro caminho é recusado', async () => {
    for (const p of ['adm', 'ana']) {
      await assertFails(setDoc(doc(entrar(p), 'outra', 'x'), { a: 1 }));
      await assertFails(getDoc(doc(entrar(p), 'usuarios', p)));
      await assertFails(setDoc(doc(entrar(p), 'usuarios', p), { a: 1 }));
    }
  });
});
