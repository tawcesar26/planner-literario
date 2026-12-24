// Busca de livros na Apple Books do Brasil e na Open Library, nesta só em edições brasileiras (ISBN 978-85 e 978-65).
// Vai para fora apenas o texto digitado na busca: nenhum dado da conta ou das leituras.
import { estado } from './dados/estado.js';

export const Busca = (() => {
  const LIMITE = 24;
  const chave = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const pegar = async (url, espera = 20000) => {
    const pedir = () => fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(espera) });
    const inicio = Date.now(); let r = await pedir();
    // A Open Library às vezes recusa por estar ocupada; uma segunda tentativa costuma bastar, se a recusa não demorou.
    if ((r.status === 503 || r.status === 429) && Date.now() - inicio < 5000) { await new Promise((ok) => setTimeout(ok, 1500)); r = await pedir(); }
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
  const naEstante = (nome) => estado.livros.find((l) => l.autor && chave(l.autor) === chave(nome))?.autor || '';
  function autor(obra) {
    const nome = obra.author_name?.[0] || '', nomes = [nome, ...(obra.author_alternative_name || [])];
    if (!nome || nome.startsWith('[')) return ['', false];
    const conhecido = nomes.map(naEstante).find(Boolean);
    if (conhecido || latino(nome)) return [conhecido || nome, true];
    const acentos = (n) => (n.match(/[áéíóúâêôãõç]/g) || []).length;
    const vezes = (n) => nomes.filter((m) => chave(m) === chave(n)).length;
    const boas = nomes.filter((n) => /^\p{Lu}[a-záéíóúâêôãõç]{2,} \p{Lu}[a-záéíóúâêôãõç]{2,}$/u.test(n)).sort((x, y) => acentos(y) - acentos(x) || vezes(y) - vezes(x));
    return [boas[0] || '', false];
  }
  const registro = (isbn, espera) => pegar(`https://brasilapi.com.br/api/isbn/v1/${isbn}`, espera);
  // O registro brasileiro às vezes traz "MURAKAMI, Haruki".
  const nomeDireto = (n) => String(n || '').replace(/^([^,]+), (.+)$/, '$2 $1').replace(/\p{Lu}{2,}/gu, (p) => p[0] + p.slice(1).toLowerCase());

  const ano = (d) => String(d || '').match(/\b(1[5-9]|20)\d\d\b/)?.[0] || '';

  /* ---------- Open Library: edições impressas, com editora e ISBN ---------- */
  async function naOpenLibrary(filtro) {
    const campos = 'key,title,author_name,author_alternative_name,editions,editions.key,editions.title,editions.isbn,editions.publisher,editions.publish_date,editions.cover_i';
    const d = await pegar(`https://openlibrary.org/search.json?limit=20&fields=${campos}&q=${encodeURIComponent(filtro)}`, 12000);
    return (d.docs || []).flatMap((o) => (o.editions?.docs || []).map((e) => ({
      titulo: arrumar(e.title), autor: autor(o)[0], autorCerto: autor(o)[1], editora: e.publisher?.[0] || '', ano: ano(e.publish_date?.[0]), isbn: (e.isbn || []).map(isbn13).find(doBrasil) || '', edicao: /^\/books\/OL\d+M$/.test(e.key) ? e.key : '',
      miniatura: linkCapa(e.cover_i, 'M'), capa: linkCapa(e.cover_i, 'L'), generos: [], outros: chave([o.title, ...(o.author_name || [])].join(' ')),
    }))).filter((l) => l.titulo);
  }
  const impressos = async (texto) => (await naOpenLibrary(`${texto} language:por`)).filter((l) => l.isbn);

  /* ---------- Apple Books do Brasil: responde rápido e traz capa e gênero, mas não as páginas nem a editora ---------- */
  // A loja mistura idiomas e não diz qual é: a descrição mostra.
  const vezes = (t, r) => (t.match(r) || []).length;
  const emPortugues = (t) => vezes(t, /\b(não|uma|você|são|também|seu|sua|em|com|ao|pela|pelo)\b|ção|ções|ões/gi) > vezes(t, /\b(una|los|las|el|con|del|y|the|and|of|to|with|und|der|die|les|des|et)\b|ción/gi);
  async function naApple(caminho) {
    const d = await pegar(`https://itunes.apple.com/${caminho}`, 8000);
    return (d.results || []).filter((e) => e.kind === 'ebook' && e.trackName).map((e) => {
      const nome = String(e.artistName || '').split(/ & |, (?!Jr|Filho|Neto)/)[0].trim(), // os seguintes costumam ser tradutores
         arte = /^https:\/\/[\w.-]+\.mzstatic\.com\//.test(e.artworkUrl100) ? e.artworkUrl100 : '', tamanho = (n) => arte.replace(/\/100x100bb\.(\w+)$/, `/${n}x${n}bb.$1`);
      return { titulo: arrumar(e.trackName), autor: naEstante(nome) || nome, autorCerto: true, editora: '', ano: ano(e.releaseDate), isbn: '', edicao: '', miniatura: tamanho(200), capa: tamanho(600), generos: (e.genres || []).filter((g) => g !== 'Livros'), estrangeiro: !emPortugues(String(e.description || '').replace(/<[^>]*>/g, ' ')) };
    });
  }

  /* ---------- as duas juntas ---------- */
  const semSerie = (t) => chave(String(t).replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')) || chave(t);
  const sobrenome = (n) => chave(n).split(' ').at(-1);
  const mesmoLivro = (a, b) => chave(a.titulo) === chave(b.titulo) && (sobrenome(a.autor) === sobrenome(b.autor) || !a.autor || !b.autor);
  // De 0 a 1: quanto do que a pessoa escreveu aparece no título ou no autor.
  function acerto(l, palavras) {
    const tudo = ` ${chave(`${l.titulo} ${l.autor}`)} ${l.outros || ''} `;
    return palavras.length ? palavras.filter((p) => tudo.includes(` ${p}`)).length / palavras.length : 1;
  }
  const DERIVADO = /^(resumo|resumen|summary|analise|analisis|guia de estudo|workbook|box|kit|colecao)\b|\b(kit|resumen|conversaciones escritas|resumo do livro|ebooks juntos)\b/;
  function ordenar(lista, texto) {
    const procurado = chave(texto), longas = procurado.split(' ').filter((p) => p.length > 2), palavras = longas.length ? longas : procurado.split(' ');
    const pontos = (l) => {
      const t = chave(l.titulo), curto = semSerie(l.titulo), porAutor = palavras.every((p) => ` ${chave(l.autor)}`.includes(` ${p}`)); // numa busca por autor, o título não conta
      return acerto(l, palavras) * 4 + (porAutor ? 0 : t === procurado ? 2 : curto === procurado || procurado.startsWith(`${curto} `) ? 1.5 : t.startsWith(procurado) ? 0.5 : 0) - (l.estrangeiro ? 3 : 0) - (DERIVADO.test(t) && !DERIVADO.test(procurado) ? 2 : 0) + (l.capa ? 0.2 : 0);
    };
    // As bases às vezes devolvem livros sem relação com o texto. Os de outro idioma só ficam se tiverem tudo o que foi escrito.
    return lista.map((l) => ({ ...l, acerto: acerto(l, palavras), pontos: pontos(l) })).filter((l) => l.acerto >= (l.estrangeiro ? 1 : 0.6)).sort((a, b) => b.pontos - a.pontos);
  }
  const semRepetir = (lista, igual) => lista.filter((l, i) => lista.findIndex((x) => igual(x, l)) === i);
  // O livro da loja recebe a editora e o ISBN da edição impressa do mesmo ano, ou da única que houver. As outras edições continuam na lista.
  function juntar(loja, impressas, porCapa) {
    if (porCapa) return semRepetir([...loja, ...impressas].filter((l) => l.capa), (x, y) => x.capa === y.capa);
    let resto = semRepetir(impressas, (x, y) => mesmoLivro(x, y) && chave(x.editora) === chave(y.editora));
    const juntos = semRepetir(loja, mesmoLivro).map((l) => {
      const edicoes = l.estrangeiro ? [] : resto.filter((x) => mesmoLivro(x, l)), par = edicoes.length === 1 ? edicoes[0] : edicoes.find((x) => x.ano && Math.abs(x.ano - l.ano) <= 1);
      edicoes.forEach((x) => { x.generos = l.generos; }); if (!par) return l;
      resto = resto.filter((x) => x !== par);
      return { ...l, autor: l.autor || par.autor, editora: par.editora, isbn: par.isbn, edicao: par.edicao, ano: par.ano || l.ano };
    });
    return [...juntos, ...resto];
  }
  /** `chegou` recebe os primeiros resultados enquanto a base mais lenta não responde. */
  async function porTexto(texto, { porCapa = false, chegou } = {}) {
    const limpo = texto.replace(/[^\p{L}\p{N}]+/gu, ' ').trim().toLowerCase(); if (!limpo) return [];
    // Uma letra solta ("q", "o") atrapalha a Open Library, que exige todas as palavras.
    const longas = limpo.split(' ').filter((p) => p.length > 1 || /\d/.test(p)).join(' ') || limpo;
    const pronta = (loja, impressas = []) => ordenar(juntar(loja, impressas, porCapa), texto).slice(0, LIMITE);
    const apple = naApple(`search?country=BR&media=ebook&limit=30&term=${encodeURIComponent(limpo)}`), aberta = impressos(longas);
    aberta.catch(() => {}); // o erro é tratado abaixo, junto com o da outra
    apple.then((l) => { const boa = pronta(l).filter((x) => x.acerto === 1 && !x.estrangeiro); if (boa.length) chegou?.(boa); }).catch(() => {});
    const [a, b] = await Promise.allSettled([apple, aberta]);
    if (a.status === 'rejected' && b.status === 'rejected') throw a.reason;
    const lista = pronta(a.value || [], b.value || []);
    await Promise.all(lista.filter((l) => !l.autorCerto && l.isbn).map(async (l) => { try { l.autor = nomeDireto((await registro(l.isbn, 2500)).authors?.[0]) || l.autor; } catch { /* fica o nome da Open Library */ } }));
    return lista;
  }
  async function porISBN(isbn) {
    const [aberta, oficial, loja] = await Promise.allSettled([naOpenLibrary(`isbn:${isbn}`), doBrasil(isbn) ? registro(isbn, 8000) : null, naApple(`lookup?country=BR&isbn=${isbn}`)]);
    const a = aberta.value?.[0], r = oficial.value, p = loja.value?.[0];
    if (!a && !r?.title && !p) { if (aberta.status === 'rejected') throw aberta.reason; return []; }
    const l = {
      ...p, ...a, titulo: a?.titulo || p?.titulo || arrumar(r.title), autor: (a?.autorCerto && a.autor) || p?.autor || naEstante(nomeDireto(r?.authors?.[0])) || nomeDireto(r?.authors?.[0]) || a?.autor || '',
      editora: a?.editora || r?.publisher || '', ano: a?.ano || ano(r?.year) || p?.ano || '', isbn, miniatura: a?.miniatura || p?.miniatura || '', capa: a?.capa || p?.capa || '', paginas: total(r?.page_count) % 500 ? total(r.page_count) : 0, generos: p?.generos || [],
    };
    // Sem capa ou gênero, a mesma obra em outra edição costuma ter.
    if (!l.capa || !l.generos.length) {
      const irma = (await naApple(`search?country=BR&media=ebook&limit=10&term=${encodeURIComponent(`${l.titulo} ${l.autor}`)}`).catch(() => [])).find((x) => semSerie(x.titulo) === semSerie(l.titulo) && sobrenome(x.autor) === sobrenome(l.autor) && !x.estrangeiro);
      if (irma) { if (!l.capa) Object.assign(l, { capa: irma.capa, miniatura: irma.miniatura }); if (!l.generos.length) l.generos = irma.generos; }
    }
    return [l];
  }

  /* ---------- páginas ---------- */
  // O registro brasileiro nem sempre traz o total; a ficha da edição na Open Library completa.
  function total(n) { const v = Math.round(Number(n)); return v > 0 && v <= 20000 ? v : 0; }
  // Em pré-vendas, o registro costuma trazer um número de enfeite, como 1000.
  const totalOficial = (isbn) => registro(isbn, 8000).then((r) => (total(r.page_count) % 500 ? total(r.page_count) : 0));
  async function paginas(l) {
    if (!l.isbn) return paginasDe(l);
    const [oficial, aberta] = await Promise.allSettled([
      totalOficial(l.isbn),
      pegar(`https://openlibrary.org${l.edicao || `/isbn/${l.isbn}`}.json`, 12000).then((r) => total(r.number_of_pages)),
    ]);
    return oficial.value || aberta.value || paginasDe(l);
  }
  // Sem ISBN, ou sem total nele: procura nas outras edições em português do mesmo livro, primeiro nas brasileiras.
  const meio = (ns) => ns.sort((x, y) => x - y)[ns.length >> 1] || 0;
  async function paginasDe(livro) {
    const mesmo = semSerie(livro.titulo), d = await pegar(`https://openlibrary.org/search.json?limit=5&fields=key,title,author_name,author_alternative_name,editions,editions.title&q=${encodeURIComponent(`${mesmo} ${sobrenome(livro.autor)}`.trim())}`, 12000);
    const obras = (d.docs || []).filter((o) => /^\/works\/OL\d+W$/.test(o.key) && [o.title, ...(o.editions?.docs || []).map((e) => e.title)].some((t) => semSerie(arrumar(t)) === mesmo)).slice(0, 2);
    const fichas = (await Promise.allSettled(obras.map((o) => pegar(`https://openlibrary.org${o.key}/editions.json?limit=200`, 12000)))).flatMap((r) => r.value?.entries || [])
      .map((e) => ({ isbn: [...(e.isbn_13 || []), ...(e.isbn_10 || [])].map(isbn13).find(Boolean) || '', portugues: (e.languages || []).some((i) => i.key === '/languages/por'), igual: semSerie(arrumar(e.title)) === mesmo, n: total(e.number_of_pages) }));
    const daqui = fichas.filter((e) => doBrasil(e.isbn) && e.igual), n = meio(daqui.map((e) => e.n).filter(Boolean)); if (n) return n;
    const oficiais = await Promise.allSettled(daqui.slice(0, 6).map((e) => totalOficial(e.isbn)));
    return meio(oficiais.map((r) => r.value).filter(Boolean)) || meio(fichas.filter((e) => e.portugues && e.igual).map((e) => e.n).filter(Boolean));
  }

  /* ---------- gênero ---------- */
  // Só escolhe entre os gêneros que a pessoa já usa: criar outros bagunçaria as estatísticas dela.
  const SINONIMOS = { suspense: ['misterio', 'policial', 'thriller'], thriller: ['suspense', 'misterio'], policial: ['misterio'], misterio: ['suspense', 'policial'], terror: ['horror'], horror: ['terror'], hq: ['quadrinho'], manga: ['manga'], juvenil: ['juvenil'], 'jovem adulto': ['juvenil'], ya: ['juvenil'], 'young adult': ['juvenil'], conto: ['conto'], classico: ['classico'] };
  const FATOS = /autoajuda|negocio|financa|saude|psicologia|biografia|memoria|historia$|politica|ciencias|filosofia|religiao|educacao|sociedade|culinaria|viagem|nao ficcao|carreira|lideranca/;
  const radical = (t) => chave(t).split(' ').map((p) => p.replace(/ais$/, 'al').replace(/s$/, '')).join(' ');
  function genero(generos, usados) {
    const lista = usados.map((g) => [g, radical(g)]);
    for (const g of generos.map(radical)) {
      const tem = (nome) => ` ${g} `.includes(` ${nome} `) && !(nome === 'ficcao' && /cientifica|nao ficcao/.test(g)) && (nome.startsWith('nao ') || !g.startsWith('nao '));
      const achado = lista.find(([, r]) => tem(r)) || lista.find(([, r]) => (SINONIMOS[r] || []).some(tem));
      if (achado) return achado[0];
    }
    const deFatos = generos.length && FATOS.test(chave(generos[0])) && !/ficcao (?!cientifica)|romance|juvenil|infantil/.test(chave(generos[0]).replace('nao ficcao', ''));
    return (deFatos && lista.find(([, r]) => r === 'nao ficcao')?.[0]) || '';
  }
  return { genero, paginas, paginasDe, procurar: (texto, opcoes) => { const i = isbn13(texto); return i ? porISBN(i) : porTexto(texto, opcoes); } };
})();
