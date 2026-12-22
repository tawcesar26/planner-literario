// Busca de livros na Open Library, só em edições publicadas no Brasil (ISBN 978-85 e 978-65).
// Vai para fora apenas o texto digitado na busca: nenhum dado da conta ou das leituras.
import { estado } from './dados/estado.js';

export const Busca = (() => {
  const LIMITE = 6;
  const chave = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const pegar = async (url, espera = 20000) => {
    const pedir = () => fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(espera) });
    let r = await pedir();
    // A Open Library às vezes recusa por estar ocupada; uma segunda tentativa costuma bastar.
    if (r.status === 503 || r.status === 429) { await new Promise((ok) => setTimeout(ok, 1500)); r = await pedir(); }
    if (!r.ok) throw new Error(r.status);
    return r.json();
  };
  // Só o endereço da capa vai para o banco. "default=false" faz uma capa que sumiu dar erro, e aí entra a inicial do título.
  const linkCapa = (id, tamanho) => (id > 0 ? `https://covers.openlibrary.org/b/id/${id}-${tamanho}.jpg?default=false` : '');

  function isbn13(t) {
    const s = String(t).replace(/[\s-]/g, '').toUpperCase();
    if (/^97[89]\d{10}$/.test(s)) return s;
    if (!/^\d{9}[\dX]$/.test(s)) return '';
    const b = `978${s.slice(0, 9)}`;
    return b + ((10 - ([...b].reduce((n, c, i) => n + c * (i % 2 ? 3 : 1), 0) % 10)) % 10);
  }
  const doBrasil = (isbn) => /^978(85|65)/.test(isbn);

  // "Natal de Poirot, O" vira "O Natal de Poirot", e "Biblioteca Da Meia-Noite" perde a maiúscula do "da".
  const arrumar = (t) => String(t || '').replace(/\s*\((em )?portugu[^)]*\)/i, '').replace(/^(.+), (os?|as?|uma?)$/i, '$2 $1')
    .replace(/(?<=[\p{L}\d] )(D[aeo]s?|E|N[ao]s?)(?= )/gu, (p) => p.toLowerCase()).trim();
  const latino = (n) => /^[\p{Script=Latin}\s.'’-]+$/u.test(n);
  // Prefere a grafia que a pessoa já usa na estante; depois, para nomes em outro alfabeto, a versão mais próxima do português.
  function autor(obra) {
    const nome = obra.author_name?.[0] || '', nomes = [nome, ...(obra.author_alternative_name || [])];
    if (!nome || nome.startsWith('[')) return ['', true];
    const usados = new Map(estado.livros.map((l) => [chave(l.autor), l.autor]));
    const conhecido = nomes.map((n) => usados.get(chave(n))).find(Boolean);
    if (conhecido || latino(nome)) return [conhecido || nome, true];
    const acentos = (n) => (n.match(/[áéíóúâêôãõç]/g) || []).length;
    const vezes = (n) => nomes.filter((m) => chave(m) === chave(n)).length;
    const boas = nomes.filter((n) => /^\p{Lu}[a-záéíóúâêôãõç]{2,} \p{Lu}[a-záéíóúâêôãõç]{2,}$/u.test(n)).sort((x, y) => acentos(y) - acentos(x) || vezes(y) - vezes(x));
    return [boas[0] || '', false];
  }
  const registro = (isbn, espera) => pegar(`https://brasilapi.com.br/api/isbn/v1/${isbn}`, espera);
  // O registro brasileiro às vezes traz "MURAKAMI, Haruki".
  const nomeDireto = (n) => String(n || '').replace(/^([^,]+), (.+)$/, '$2 $1').replace(/\p{Lu}{2,}/gu, (p) => p[0] + p.slice(1).toLowerCase());

  async function naOpenLibrary(filtro) {
    const campos = 'key,title,author_name,author_alternative_name,editions,editions.key,editions.title,editions.isbn,editions.publisher,editions.cover_i';
    const d = await pegar(`https://openlibrary.org/search.json?limit=12&fields=${campos}&q=${encodeURIComponent(filtro)}`);
    return (d.docs || []).flatMap((o) => (o.editions?.docs || []).map((e) => ({
      titulo: arrumar(e.title), autor: autor(o)[0], autorCerto: autor(o)[1], editora: e.publisher?.[0] || '', isbn: (e.isbn || []).map(isbn13).find(doBrasil) || '', edicao: /^\/books\/OL\d+M$/.test(e.key) ? e.key : '',
      miniatura: linkCapa(e.cover_i, 'M'), capa: linkCapa(e.cover_i, 'L'), palavras: chave([e.title, o.title, ...(o.author_name || [])].join(' ')),
    }))).filter((l) => l.titulo && l.isbn);
  }
  async function porISBN(isbn) {
    if (!doBrasil(isbn)) return [];
    const [aberta, oficial] = await Promise.allSettled([naOpenLibrary(`isbn:${isbn}`), registro(isbn, 8000)]);
    const a = aberta.value?.[0], r = oficial.value;
    if (!a && !r?.title) { if (aberta.status === 'rejected') throw aberta.reason; return []; }
    return [{ ...a, titulo: a?.titulo || r.title, autor: (a?.autorCerto && a.autor) || nomeDireto(r?.authors?.[0]) || a?.autor || '', editora: a?.editora || r?.publisher || '', isbn, miniatura: a?.miniatura || '', capa: a?.capa || '', paginas: Math.round(Number(r?.page_count)) || 0 }];
  }
  async function porTexto(texto) {
    const palavras = chave(texto).split(' ').filter((p) => p.length > 2);
    const limpo = texto.replace(/[^\p{L}\p{N}]+/gu, ' ').trim().toLowerCase();
    if (!limpo) return [];
    const pontos = (l) => palavras.filter((p) => ` ${l.palavras} `.includes(` ${p} `)).length;
    const vistos = new Set();
    // A base às vezes devolve livros sem nenhuma relação com o texto: esses ficam de fora.
    const lista = (await naOpenLibrary(`${limpo} isbn:(97885* OR 97865*)`))
      .map((l) => ({ ...l, pontos: pontos(l) + (chave(l.titulo) === chave(texto) ? 1 : 0) })).filter((l) => l.pontos || !palavras.length)
      .sort((a, b) => b.pontos - a.pontos || !!b.capa - !!a.capa)
      .filter((l) => { const k = chave(l.titulo + l.autor + l.editora); return !vistos.has(k) && vistos.add(k); })
      .slice(0, LIMITE);
    await Promise.all(lista.filter((l) => !l.autorCerto).map(async (l) => { try { l.autor = nomeDireto((await registro(l.isbn, 2500)).authors?.[0]) || l.autor; } catch { /* fica o nome da Open Library */ } }));
    return lista;
  }
  // O registro brasileiro nem sempre traz o total de páginas; a ficha da edição na Open Library completa.
  const total = (n) => { const v = Math.round(Number(n)); return v > 0 && v <= 20000 ? v : 0; };
  async function paginas({ isbn, edicao }) {
    const [oficial, aberta] = await Promise.allSettled([
      registro(isbn, 8000).then((r) => total(r.page_count)),
      pegar(`https://openlibrary.org${edicao || `/isbn/${isbn}`}.json`, 12000).then((r) => total(r.number_of_pages)),
    ]);
    return oficial.value || aberta.value || 0;
  }
  // Para um livro que já está na estante: a primeira edição brasileira com o mesmo título que informe o total.
  async function paginasDe(livro) {
    const curto = (t) => chave(String(t).replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')) || chave(t), mesmo = curto(livro.titulo);
    const achados = (await porTexto(`${mesmo} ${livro.autor}`.trim())).filter((l) => curto(l.titulo) === mesmo);
    const totais = await Promise.all(achados.map(paginas));
    return totais.find(Boolean) || 0;
  }
  return { paginas, paginasDe, procurar: (texto) => { const i = isbn13(texto); return i ? porISBN(i) : porTexto(texto); } };
})();
