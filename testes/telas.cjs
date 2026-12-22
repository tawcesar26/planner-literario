// Usa o site montado como duas pessoas em dois aparelhos, com o emulador e dados fictícios.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), assert = require('assert');
const SITE = path.join(__dirname, '../.firebase/telas'), U = 'http://localhost:4000/', FS = 'http://127.0.0.1:8080/v1/projects/demo-bookie/databases/(default)/documents', H = { authorization: 'Bearer owner', 'content-type': 'application/json' };
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp' };
const val = (v) => (typeof v === 'boolean' ? { booleanValue: v } : v instanceof Date ? { timestampValue: v.toISOString() } : { stringValue: v });
const por = (c, o) => fetch(`${FS}/${c}`, { method: 'PATCH', headers: H, body: JSON.stringify({ fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, val(v)])) }) }).then((r) => assert(r.ok, 'seed'));
const lista = async (c) => (await (await fetch(`${FS}/${c}?pageSize=300`, { headers: H })).json()).documents || [];
const acesso = (e, m = {}) => por(`acessos/${e}`, { nome: e.split('@')[0], papel: 'leitor', temPlanner: true, situacao: 'ativo', criadoEm: new Date(), ...m });
let falhas = 0;
(async () => {
  const b = await chromium.launch({ args: ['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests,PrivateNetworkAccessSendPreflights'] });
  const abrir = async (email, verif = true) => {
    const c = await b.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: 'America/Sao_Paulo', locale: 'pt-BR' }), erros = [];
    await c.route('**/*', (r) => { const u = r.request().url(); if (u.startsWith(U)) { const f = path.join(SITE, new URL(u).pathname.replace(/\/$/, '/index.html')); return r.fulfill({ body: fs.readFileSync(f), contentType: T[f.split('.').pop()] }); } return u.startsWith('http://127.0.0.1') ? r.continue() : r.abort(); });
    const p = await c.newPage(); p.on('pageerror', (e) => { erros.push(e.message); console.log('   PAGEERROR', e.message); }); p.avisos = []; p.on('dialog', (d) => { p.avisos.push(d.message()); d.accept(); });
    p.log = []; p.on('console', (m) => m.type() === 'error' && p.log.push(m.text()));
    await p.goto(U); await p.waitForSelector('[data-faz=entrar]'); if (email) await p.evaluate(([e, v]) => entrarNoEmulador(e, v), [email, verif]); p.erros = erros; p.c = c; return p;
  };
  const ve = (p, t, s = '#tela') => p.waitForFunction(([t, s]) => document.querySelector(s)?.textContent.includes(t), [t, s], { timeout: 6000 });
  const naoVe = (p, t, s = '#tela') => p.waitForFunction(([t, s]) => !document.querySelector(s)?.textContent.includes(t), [t, s], { timeout: 6000 });
  const status = (p, t) => ve(p, t, '#situacao');
  const ac = (p, a, id) => p.click(`[data-acao="${a}"]${id ? `[data-id="${id}"]` : ''}:visible`);
  const faz = (p, f) => p.click(`[data-faz="${f}"]:visible`);
  const novo = async (p, t, { capa, ano } = {}) => { await p.click('.topo [data-acao=novo]'); await p.fill('#form [name=titulo]', t); if (capa) { await p.setInputFiles('[name=arquivo]', path.join(SITE, capa)); await p.waitForSelector('#previa img'); } if (ano) { await p.focus('#form [name=inicio]'); await p.keyboard.type('0501' + ano); } await p.click('#form [type=submit]'); };
  const ir = (p, h) => p.evaluate((h) => { location.hash = h; }, h);
  const teste = async (n, f) => { const t = Date.now(); try { await f(); console.log('ok   ', n, Date.now() - t + 'ms'); } catch (e) { falhas++; console.log('FALHA', n, '\n     ', e.message.split('\n').slice(0, 3).join(' ')); } };
  const caso = {
    async acesso() {
      await teste('não liberado vê o próprio e-mail; ao liberar, entra sozinho', async () => { const p = await abrir('nova@x.com'); await ve(p, 'Falta a sua liberação'); await ve(p, 'nova@x.com'); await acesso('nova@x.com'); await ve(p, 'Minhas leituras'); await acesso('nova@x.com', { situacao: 'suspenso' }); await ve(p, 'Conta suspensa'); await naoVe(p, 'Minhas leituras'); await faz(p, 'sair'); await p.waitForSelector('[data-faz=entrar]'); assert.equal(p.erros.length, 0); });
      await teste('regras recusando a consulta têm mensagem própria', async () => { const p = await abrir('nverif@x.com', false); await ve(p, 'O banco recusou a consulta'); });
      await teste('administrador sem planner só vê a administração e ativa o dele', async () => { await acesso('adm@x.com', { papel: 'admin', temPlanner: false }); const p = await abrir('adm@x.com'); await ve(p, 'Administração'); assert(!await p.isVisible('.menu')); await ir(p, '#/estante'); await ve(p, 'Em construção'); await faz(p, 'ativarPlanner'); await p.waitForSelector('#menu-admin:visible'); await ir(p, '#/painel'); await ve(p, 'Minhas leituras'); await p.click('#menu-admin'); await ve(p, 'Em construção'); });
      await teste('leitora não chega na administração', async () => { await acesso('leit@x.com'); const p = await abrir('leit@x.com'); await ve(p, 'Minhas leituras'); await ir(p, '#/admin'); await ve(p, 'Minhas leituras'); assert(!await p.isVisible('#menu-admin')); });
    },
    async livros() {
      await acesso('ana@x.com'); const a = await abrir('ana@x.com'), z = await abrir('ana@x.com'); await ve(a, 'Minhas leituras'); await ve(z, 'Minhas leituras'); await ir(z, '#/estante');
      const uid = async () => (await (await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/demo-bookie/accounts:query', { method: 'POST', headers: H, body: '{}' })).json()).userInfo.find((u) => u.email === 'ana@x.com').localId;
      const u = await uid();
      await teste('livro salvo num aparelho aparece no outro', async () => { await novo(a, 'Primeiro'); await ve(a, 'Primeiro'); await ve(z, 'Primeiro'); await status(a, 'Salvo'); });
      await teste('ano com 5 dígitos é recusado no formulário', async () => { await novo(a, 'Errado', { ano: '20244' }); await ve(a, '4 dígitos', '#erro'); await a.click('#form .janela-pe [data-acao=fechar]'); });
      await teste('capa enviada aparece nos dois; trocar apaga a antiga', async () => { await novo(a, 'Com capa', { capa: 'img/icone.png' }); await a.waitForSelector('#tela img.capa'); await z.waitForSelector('#tela img.capa'); assert.equal((await lista(`usuarios/${u}/capas`)).length, 1); const um = (await lista(`usuarios/${u}/capas`))[0].name; await a.click('.livro:has(img.capa)'); await a.waitForSelector('#previa img'); await a.setInputFiles('[name=arquivo]', path.join(SITE, 'img/mascote.png')); await a.waitForTimeout(500); await a.click('#form [type=submit]'); await status(a, 'Salvo'); await a.waitForTimeout(500); const d = await lista(`usuarios/${u}/capas`); assert.equal(d.length, 1); assert.notEqual(d[0].name, um); const src = (p) => p.getAttribute('#tela img.capa', 'src'); await z.waitForFunction((s) => document.querySelector('#tela img.capa')?.src === s, await src(a)); });
      await teste('editar sem mexer na capa mantém a capa', async () => { await a.click('.livro:has(img.capa)'); await a.fill('#form [name=autor]', 'Alguém'); await a.click('#form [type=submit]'); await ve(z, 'Alguém'); await z.waitForSelector('#tela img.capa'); });
      await teste('conexão cai no meio: envia ao voltar, e a página avisa antes de fechar', async () => {
        await a.c.setOffline(true); await status(a, 'Sem internet'); await novo(a, 'Escrito na queda'); await ve(a, 'Escrito na queda'); await a.click('.livro:has-text("Primeiro")'); await ac(a, 'excluir'); await naoVe(a, 'Primeiro');
        assert.equal(await a.evaluate(() => !dispatchEvent(new Event('beforeunload', { cancelable: true }))), true); assert(!(await z.textContent('#tela')).includes('Escrito na queda'));
        await a.c.setOffline(false); await ve(z, 'Escrito na queda'); await naoVe(z, 'Primeiro'); await status(a, 'Salvo'); assert.equal(await a.evaluate(() => !dispatchEvent(new Event('beforeunload', { cancelable: true }))), false); });
      await teste('lixeira: restaura e apaga de vez, com a capa', async () => { await ir(z, '#/personalizar'); await ac(z, 'secao', 'conta'); await ve(z, 'Livros excluídos'); await faz(z, 'restaurar'); await ve(a, 'Primeiro'); await a.click('.livro:has(img.capa)'); await ac(a, 'excluir'); await ve(z, 'Com capa'); await faz(z, 'apagar'); await naoVe(z, 'Com capa'); await z.waitForTimeout(500); assert.equal((await lista(`usuarios/${u}/capas`)).length, 0); assert.equal((await lista(`usuarios/${u}/livros`)).length, 2); });
      await teste('terminar um livro', async () => { await ir(a, '#/painel'); await ac(a, 'terminei'); await a.click('#form-terminar [type=submit]'); await ve(a, 'foi para os lidos', '#aviso'); await status(a, 'Salvo'); });
      await teste('sair: nada de livros fica no aparelho', async () => { await ir(z, '#/personalizar'); await faz(z, 'sair'); await z.waitForSelector('[data-faz=entrar]'); await z.waitForTimeout(300); const b = await z.evaluate(async () => (await indexedDB.databases()).map((d) => d.name)); assert(!b.some((n) => n.startsWith('firestore/')), b.join()); assert.equal(await z.evaluate(() => localStorage.getItem('bookie-aparencia')), null); });
      assert.deepEqual([...a.erros, ...z.erros], []);
    },
    async ajustes() { const bia = 'bia@x.com';
      await acesso(bia); const a = await abrir(bia), z = await abrir(bia); await ve(a, 'Minhas leituras'); await ve(z, 'Minhas leituras'); await ir(a, '#/personalizar'); await ir(z, '#/personalizar');
      const tema = (p) => p.evaluate(() => document.documentElement.dataset.tema);
      await teste('salvar pela primeira vez e ver no outro', async () => { await ac(a, 'secao', 'aparencia'); await ac(a, 'tema', 'noite'); await status(a, 'não salvas'); assert.equal(await tema(z), 'ameixa'); await ac(a, 'salvarTudo'); await z.waitForFunction(() => document.documentElement.dataset.tema === 'noite'); await status(a, 'Salvo'); });
      await teste('rascunho sobrevive à mudança do outro, e um não desfaz o outro', async () => { await ac(z, 'secao', 'aparencia'); await ac(z, 'cantos', 'retos'); await ac(a, 'fonte', 'maquina'); await ac(a, 'salvarTudo'); await z.waitForFunction(() => document.documentElement.dataset.fonte === 'maquina'); assert.equal(await z.evaluate(() => document.documentElement.dataset.cantos), 'retos'); await ac(z, 'salvarTudo'); await a.waitForFunction(() => document.documentElement.dataset.cantos === 'retos'); assert.equal(await a.evaluate(() => document.documentElement.dataset.fonte), 'maquina'); assert.equal(await tema(a), 'noite'); });
      await teste('voltar às cores do tema apaga as cores trocadas', async () => { await a.fill('[data-cor=papel]', '#ffeedd'); await a.keyboard.press('Tab'); await ac(a, 'salvarTudo'); const cor = (p) => p.evaluate(() => document.documentElement.style.getPropertyValue('--papel')); await z.waitForFunction(() => document.documentElement.style.getPropertyValue('--papel') === '#ffeedd'); await ac(a, 'limparCores'); await ac(a, 'salvarTudo'); await z.waitForFunction(() => !document.documentElement.style.getPropertyValue('--papel')); });
      await teste('citação digitada não some quando o outro salva', async () => { await ac(a, 'secao', 'mascote'); await a.fill('[name=texto]', 'Frase pela metade'); await a.click('h1'); await ac(z, 'tema', 'cafe'); await ac(z, 'salvarTudo'); await z.waitForTimeout(800); assert.equal(await a.inputValue('[name=texto]'), 'Frase pela metade'); await a.click('.nova-citacao button'); await a.waitForFunction(() => document.documentElement.dataset.tema === 'cafe'); await ac(a, 'salvarTudo'); await ac(z, 'secao', 'mascote'); await ve(z, 'Frase pela metade'); });
      await teste('metas, listas e mascote enviado', async () => { await a.setInputFiles('#novo-mascote', path.join(SITE, 'img/icone.png')); await ve(a, 'Meu mascote'); await ac(a, 'secao', 'planner'); await a.fill('[data-meta="2026"]', '12'); await a.keyboard.press('Tab'); await a.fill('[data-campo=generos] input', 'Terror'); await a.keyboard.press('Enter'); await ac(a, 'salvarTudo'); await ve(z, 'Meu mascote'); await ac(z, 'secao', 'planner'); await ve(z, 'Terror'); assert.equal(await z.inputValue('[data-meta="2026"]'), '12'); });
      await teste('mudança recusada é desfeita com aviso', async () => { await a.c.setOffline(true); await status(a, 'Sem internet'); await ac(a, 'secao', 'aparencia'); await ac(a, 'tema', 'mel'); await ac(a, 'salvarTudo'); await acesso(bia, { situacao: 'suspenso' }); await a.c.setOffline(false); await ve(a, 'Conta suspensa'); await a.waitForTimeout(500); await acesso(bia); await ve(a, 'Personalizar'); assert.equal(await tema(a), 'cafe'); await ve(a, 'foi desfeita', '#aviso'); });
      await teste('escolha de arquivo resiste a uma novidade do outro aparelho', async () => { await ac(a, 'secao', 'mascote'); const espera = a.waitForEvent('filechooser'); await a.click('label.enviar'); const fc = await espera; await ac(z, 'secao', 'aparencia'); await ac(z, 'fonte', 'moderna'); await ac(z, 'salvarTudo'); await z.waitForTimeout(700); await fc.setFiles(path.join(SITE, 'img/gato.svg')); await status(a, 'não salvas'); await a.click('h1'); await ac(a, 'salvarTudo'); await status(a, 'Salvo'); });
      await teste('descartar', async () => { await ac(z, 'secao', 'aparencia'); await ac(z, 'tema', 'menta'); await ac(z, 'descartarTudo'); assert.equal(await tema(z), 'cafe'); });
      assert.deepEqual([...a.erros, ...z.erros], []);
    },
    async offline() {
      await acesso('cid@x.com');
      await teste('primeira abertura sem internet não mostra planner vazio', async () => { const p = await abrir('cid@x.com'); await ve(p, 'Minhas leituras'); await p.c.setOffline(true); await p.reload(); await ve(p, 'Não consegui buscar'); await p.c.setOffline(false); await ve(p, 'Minhas leituras'); });
    },
  };
  const fila = Object.entries(caso); await Promise.all([1, 2, 3, 4].map(async () => { while (fila.length) { const [n, f] = fila.shift(); await f().catch((e) => { falhas++; console.log('FALHA GERAL', n, e.message.split('\n').slice(0, 4).join(' ')); }); } }));
  await b.close(); console.log(falhas ? `${falhas} falhas` : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
})();
