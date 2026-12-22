// Lê os livros da versão antiga, na planilha. Só serve para a importação: apagar junto com ela depois da troca do site.
// O endereço é público e não dá acesso a nada; quem protege os dados é a senha de cada pessoa.
const ENDERECO = 'https://script.google.com/macros/s/AKfycbyt213FrYoNP7D20xYpOxcNYGbwMAohLr0Kb6CQilzI3CrW6OcAtV__dYmpVKGy7GYKQA/exec';
const ERROS = {
  senha: 'Usuário ou senha incorretos.', bloqueado: 'Muitas tentativas. Espere 15 minutos e tente de novo.', suspenso: 'Esta conta está suspensa no site antigo.',
  permissao: 'Esta conta é de administrador e não tem livros no site antigo.',
};
async function pedir(pedido) {
  let r;
  try {
    // Texto simples evita a verificação prévia do navegador, que o Apps Script não responde.
    r = await (await fetch(ENDERECO, { method: 'POST', body: JSON.stringify(pedido), credentials: 'omit', signal: AbortSignal.timeout(60000) })).json();
  } catch { throw new Error(navigator.onLine ? 'Não consegui falar com a planilha. Tente de novo em instantes.' : 'Você está sem internet.'); }
  if (!r.ok) throw new Error(ERROS[r.erro] || `A planilha respondeu: ${r.erro}`);
  return r;
}
// A senha não sai do navegador: vai só esta prova, a mesma que o site antigo calcula.
async function provar(senha, sal) {
  const chave = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt: Uint8Array.from(sal.match(/../g), (x) => parseInt(x, 16)) }, chave, 256);
  return [...new Uint8Array(bits)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
/** Entra, lê tudo e sai. Nada do acesso fica guardado. */
export async function lerPlanilha(usuario, senha) {
  const { sal } = await pedir({ acao: 'sal', usuario });
  const { acesso } = await pedir({ acao: 'entrar', usuario, prova: await provar(senha, sal), aparelho: 'Outro aparelho' });
  try { return await pedir({ acao: 'ler', acesso }); } finally { pedir({ acao: 'sair', acesso }).catch(() => {}); }
}
