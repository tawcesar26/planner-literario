// Entrada com usuário e senha, convites e a seção Conta de Personalizar.
import { logo } from './aparencia.js';
import { ENDERECO } from './dados/estado.js';
import { Planilha } from './dados/planilha.js';
import { desenhar } from './navegacao.js';
import { $, avisar, esc } from './util.js';

export const Conta = (() => {
  const ERROS = {
    senha: 'Usuário ou senha incorretos.', bloqueado: 'Muitas tentativas. Espere 15 minutos e tente de novo.', convite: 'Este convite já foi usado ou venceu. Peça outro ao administrador.',
    suspenso: 'Esta conta está suspensa. Fale com o administrador.', chave: 'O script da planilha ainda é o antigo. Cole a versão nova e implante de novo.', acesso: 'Seu acesso terminou. Entre de novo.',
    internet: 'Você está sem internet.', contato: 'Não consegui falar com a planilha. Tente de novo em instantes.',
  };
  const texto = (e) => (typeof e === 'string' ? e : ERROS[e?.tipo] || (e?.detalhe ? `A planilha respondeu: ${e.detalhe}` : 'Não deu certo. Tente de novo.'));
  const v = { modo: 'entrar', convite: '', quem: null };
  const SCRIPT = { url: ENDERECO };
  const aparelho = () => (matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600 ? 'Celular' : 'Computador');

  /* ---------- senha ---------- */
  const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  const salNovo = () => hex(crypto.getRandomValues(new Uint8Array(16)));
  // A senha não sai do navegador: vai só esta prova, lenta de calcular de propósito para dificultar adivinhações.
  async function provar(senha, sal) {
    const chave = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
    return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt: Uint8Array.from(sal.match(/../g), (x) => parseInt(x, 16)) }, chave, 256));
  }
  const conferirNova = (f, usuario) => {
    if (f.senha.value.length < 10) throw 'A senha precisa ter pelo menos 10 caracteres.';
    if (f.senha.value.toLowerCase().includes(usuario) && f.senha.value.length < usuario.length + 6) throw 'Não use o nome de usuário como senha.';
    if (f.senha.value !== f.repete.value) throw 'As senhas não são iguais.';
  };

  /* ---------- links ---------- */
  const site = () => location.origin + location.pathname;
  const link = (convite) => `${site()}#/entrar/${btoa(JSON.stringify({ c: convite })).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
  // Só o código do convite é lido do link. O endereço do script é sempre o do site, para um link falso não receber senhas.
  function abrirLink(t) {
    let d; try { d = JSON.parse(atob(t.replace(/-/g, '+').replace(/_/g, '/'))); } catch { throw 'Este link está incompleto. Copie de novo.'; }
    v.quem = null; v.convite = String(d.c || ''); v.modo = v.convite ? 'convite' : 'entrar';
  }
  // O convite sai da barra de endereço assim que é lido, para não ficar no histórico.
  function lerDaBarra() {
    const t = /^#\/entrar\/([\w-]+)$/.exec(location.hash)?.[1];
    if (!t) return;
    history.replaceState(null, '', '#/entrar');
    try { abrirLink(t); if (v.convite) verConvite().catch((e) => mostrarErro(texto(e))); } catch (e) { setTimeout(() => mostrarErro(texto(e))); }
  }
  const mostrarErro = (t) => { const e = $('#erro-entrar'); if (e) e.textContent = t; };

  /* ---------- telas ---------- */
  const novas = '<label>Senha nova<input type="password" name="senha" autocomplete="new-password"></label><label>Repita a senha<input type="password" name="repete" autocomplete="new-password"></label>';
  function entrada() {
    const atual = Planilha.conta(), convite = v.modo === 'convite';
    const titulo = !convite ? 'Entrar' : v.quem ? `Olá, ${esc(v.quem.nome)}!` : 'Usar convite';
    const sub = !convite ? 'Seus livros, em qualquer aparelho.' : v.quem ? `Seu usuário é <strong>${esc(v.quem.usuario)}</strong>. Crie uma senha com pelo menos 10 caracteres.` : 'Com o convite, você cria a sua senha.';
    const campos = !convite ? `<label>Usuário<input name="usuario" autocomplete="username" autocapitalize="off" spellcheck="false" value="${esc(atual?.usuario || '')}"></label><label>Senha<input type="password" name="senha" autocomplete="current-password"></label>`
      : v.quem ? `<input name="usuario" autocomplete="username" value="${esc(v.quem.usuario)}" hidden>${novas}`
        : `<label>Link ou código do convite<input name="convite" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(v.convite)}"></label>`;
    return `<section class="cartao entrada">${atual ? `<a href="#/painel"><img class="logo" src="${logo()}" alt="Bookie" width="960" height="319"></a>` : `<img class="logo" src="${logo()}" alt="Bookie" width="960" height="319">`}<h1>${titulo}</h1><p class="suave">${sub}</p>
      ${atual?.usuario ? `<p class="faixa-previa">Este aparelho está na conta de <strong>${esc(atual.nome)}</strong>.</p>` : ''}
      <form id="form-entrar" class="campos uma" novalidate>${campos}<p class="erro" id="erro-entrar" role="alert"></p><button class="botao">${!convite ? 'Entrar' : v.quem ? 'Salvar senha e entrar' : 'Continuar'}</button></form>
      <button class="ligacao" type="button" data-acao="conta" data-faz="${convite ? 'modoEntrar' : 'modoConvite'}">${convite ? 'Já tenho senha' : 'Tenho um convite'}</button>
      ${convite ? '' : '<p class="dica">Esqueceu a senha? Peça um convite novo ao administrador.</p>'}</section>`;
  }
  const secao = () => {
    const c = Planilha.conta();
    if (!c.usuario) return `${Planilha.quadro('Planilha conectada')}
      <section class="cartao convite"><div><h2>Crie a sua senha</h2><p class="suave">Este aparelho ainda usa a chave antiga. Com o convite, você passa a entrar com usuário e senha.</p></div><button class="botao claro" type="button" data-acao="conta" data-faz="usarConvite">Usar convite</button></section>`;
    return `${Planilha.quadro(esc(c.nome), `Usuário: ${esc(c.usuario)}`)}
      <section class="cartao convite"><div><h2>Usar em outro aparelho</h2><p class="suave">Abra o site no outro aparelho e entre com seu usuário e senha.</p></div><button class="botao claro" type="button" data-acao="conta" data-faz="copiarLink">Copiar link</button></section>
      <section class="cartao"><details><summary>Trocar senha</summary>${formSenha()}</details></section>`;
  };
  const formSenha = () => `<form id="form-senha" class="campos uma depois" novalidate><input name="usuario" autocomplete="username" value="${esc(Planilha.conta()?.usuario || '')}" hidden>
    <label>Senha atual<input type="password" name="atual" autocomplete="current-password"></label>${novas}<p class="dica">Os outros aparelhos vão precisar entrar de novo.</p><p class="erro" role="alert"></p><div><button class="botao claro">Salvar senha</button></div></form>`;

  /* ---------- envio ---------- */
  async function verConvite() {
    v.quem = await Planilha.pedir({ acao: 'convite', convite: v.convite }, SCRIPT);
    desenhar(); $('#form-entrar')?.senha.focus();
  }
  async function concluir(r) {
    const c = { ...SCRIPT, acesso: r.acesso, usuario: r.usuario, nome: r.nome, papel: r.papel };
    if (!await Planilha.assumir(c, r.principal)) { Planilha.pedir({ acao: 'sair' }, c).catch(() => {}); return desenhar(); }
    Object.assign(v, { modo: 'entrar', convite: '', quem: null });
    const destino = r.papel === 'admin' ? '#/admin' : '#/painel';
    // Se o endereço já era esse, ele não muda e a tela precisa ser desenhada aqui.
    if (location.hash === destino) desenhar(); else location.hash = destino;
  }
  async function entrar(f) {
    if (v.modo === 'entrar') {
      const usuario = f.usuario.value.trim().toLowerCase(), senha = f.senha.value;
      if (!usuario || !senha) throw 'Informe usuário e senha.';
      const { sal } = await Planilha.pedir({ acao: 'sal', usuario }, SCRIPT);
      return concluir(await Planilha.pedir({ acao: 'entrar', usuario, prova: await provar(senha, sal), aparelho: aparelho() }, SCRIPT));
    }
    if (!v.quem) {
      const t = f.convite.value.trim(), noLink = /#\/entrar\/([\w-]+)$/.exec(t)?.[1];
      if (noLink) abrirLink(noLink); else v.convite = t;
      if (!v.convite) throw 'Cole o link ou o código do convite.';
      return verConvite();
    }
    conferirNova(f, v.quem.usuario);
    const sal = salNovo();
    return concluir(await Planilha.pedir({ acao: 'criarSenha', convite: v.convite, sal, prova: await provar(f.senha.value, sal), aparelho: aparelho() }, SCRIPT));
  }
  async function trocar(f) {
    const usuario = Planilha.conta().usuario;
    if (!f.atual.value) throw 'Informe a senha atual.';
    conferirNova(f, usuario);
    const antigo = (await Planilha.pedir({ acao: 'sal', usuario })).sal, sal = salNovo();
    await Planilha.pedir({ acao: 'trocarSenha', atual: await provar(f.atual.value, antigo), sal, prova: await provar(f.senha.value, sal) }).catch((e) => { throw e.tipo === 'senha' ? 'A senha atual está incorreta.' : e; });
    f.reset(); f.closest('details')?.removeAttribute('open'); f.closest('dialog')?.close(); avisar('Senha trocada.');
  }
  async function enviar(f) {
    const erro = f.querySelector('.erro'), b = f.querySelector('button:not([type=button])'), rotulo = b.textContent;
    erro.textContent = ''; b.disabled = true; b.textContent = 'Aguarde…';
    try { await (f.id === 'form-senha' ? trocar(f) : entrar(f)); } catch (e) { (f.isConnected ? erro : $('#erro-entrar') || erro).textContent = texto(e); if (!e?.tipo && typeof e !== 'string') console.error(e); }
    b.disabled = false; b.textContent = rotulo;
  }
  async function copiar(t, aviso) {
    try { await navigator.clipboard.writeText(t); avisar(aviso); } catch { prompt('Copie o link:', t); }
  }
  function acao({ faz }) {
    if (faz === 'modoEntrar' || faz === 'modoConvite') { v.modo = faz === 'modoEntrar' ? 'entrar' : 'convite'; v.quem = null; desenhar(); }
    else if (faz === 'usarConvite') { v.modo = 'convite'; v.quem = null; location.hash = '#/entrar'; }
    else if (faz === 'copiarLink') copiar(site(), location.hostname === 'localhost' ? 'Copiado. Este link só abre neste computador até o site ser publicado.' : 'Link copiado.');
    else if (faz === 'sair') Planilha.desconectar();
  }
  return { lerDaBarra, entrada, secao, formSenha, enviar, acao, link, copiar, texto };
})();
