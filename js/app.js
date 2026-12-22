const $ = (s) => document.querySelector(s);
const tela = $('#tela'), janela = $('#janela'), form = $('#form');
const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const TEMAS = {
  ameixa: 'Ameixa', lavanda: 'Lavanda', rosa: 'Rosa', cereja: 'Cereja', terracota: 'Terracota', pessego: 'Pêssego',
  mel: 'Mel', oliva: 'Oliva', salvia: 'Sálvia', menta: 'Menta', oceano: 'Oceano', ceu: 'Céu',
  cafe: 'Café', papel: 'Papel', grafite: 'Grafite', noite: 'Noite', meianoite: 'Meia-noite', floresta: 'Floresta',
};
// Cada cor que pode ser trocada por cima do tema: [nome, onde aparece].
const CORES = {
  cor: ['Principal', 'Botões, links e gráficos'], faixa: ['Destaque', 'Botões claros e realces'],
  fundo: ['Fundo', 'Atrás de tudo'], papel: ['Cartões', 'Caixas e janelas'],
  tinta: ['Texto', 'Títulos e textos'], suave: ['Texto de apoio', 'Datas e legendas'],
  borda: ['Linhas', 'Divisões e contornos'], apoio: ['Etiquetas', 'Gêneros e formatos'],
};
const corValida = (x) => /^#[0-9a-f]{6}$/i.test(x);
const contraste = (a, b) => {
  const luz = (h) => [1, 3, 5].reduce((s, i, n) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return s + [0.2126, 0.7152, 0.0722][n] * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); }, 0.05);
  const x = luz(a), y = luz(b); return Math.max(x, y) / Math.min(x, y);
};
const corAtual = (k) => { const v = getComputedStyle(document.documentElement).getPropertyValue(`--${k}`).trim(); return v.length === 4 ? v.replace(/[0-9a-f]/gi, '$&$&') : v; };
const legivel = (fundo) => (contraste('#ffffff', fundo) >= contraste('#1f151b', fundo) ? '#ffffff' : '#1f151b');
// Em fundo escuro, o nome da logomarca fica claro.
const logo = () => (legivel(corAtual('fundo')) === '#ffffff' ? 'img/logo-escura.webp' : 'img/logo.webp');
function aplicarCores(cores) {
  const e = document.documentElement.style, por = (k, v) => (v ? e.setProperty(`--${k}`, v) : e.removeProperty(`--${k}`));
  Object.keys(CORES).forEach((k) => por(k, cores[k]));
  // O texto dos botões e das etiquetas acompanha a cor escolhida, para continuar legível.
  por('sobre-cor', cores.cor && legivel(cores.cor)); por('apoio-tinta', cores.apoio && legivel(cores.apoio));
  e.colorScheme = cores.papel ? (legivel(cores.papel) === '#ffffff' ? 'dark' : 'light') : '';
  document.querySelectorAll('.logo').forEach((i) => { if (i.getAttribute('src') !== logo()) i.src = logo(); });
}
// Pares que aparecem juntos no site. Abaixo de 4,5 a leitura fica difícil.
const PARES = [['tinta', 'papel'], ['tinta', 'fundo'], ['suave', 'papel'], ['suave', 'fundo'], ['cor', 'papel'], ['cor', 'fundo'], ['cor', 'faixa']];
function avisoCores() {
  const ruins = PARES.filter(([x, y]) => contraste(corAtual(x), corAtual(y)) < 4.5).map(([x, y]) => `${CORES[x][0]} sobre ${CORES[y][0]}`);
  return ruins.length ? `Pode ficar difícil de ler: ${ruins.join(', ')}. Escolha tons mais diferentes entre si.` : '';
}
const FONTES = { classica: 'Clássica', moderna: 'Moderna', maquina: 'Máquina' };
const CANTOS = { redondos: 'Redondos', retos: 'Retos' };
const CORES_MESES = {
  planilha: ['Da planilha', [...estado.config.coresMeses]],
  suaves: ['Suaves', ['#a9d6f5', '#f7c1c1', '#e3a2b8', '#b5e3c6', '#dfbdf0', '#c9e3a5', '#f8dc92', '#f5c3e6', '#f3a6a0', '#c0d8f0', '#e0dd9a', '#a5cfb8']],
  tema: ['Cor do tema', Array(12).fill('')],
};
const corMes = (i) => `--mes:${/^#[0-9a-f]{6}$/i.test(estado.config.coresMeses[i]) ? estado.config.coresMeses[i] : 'var(--cor)'}`;
const MODELOS = {
  completo: ['Completo', 'Um pouco de tudo', [['pessoa', 'inteira'], ['mascote', 'meia'], ['citacao', 'meia'], ['lendo', 'meia'], ['meta', 'meia'], ['indicadores', 'inteira'], ['meses', 'meia'], ['generos', 'meia']]],
  leitor: ['Leitor', 'Relógio, leitura atual e capas', [['pessoa', 'inteira'], ['relogio', 'inteira'], ['lendo', 'meia'], ['citacao', 'meia'], ['recentes', 'inteira']]],
  aconchego: ['Aconchego', 'Mascote, citação e favoritos', [['pessoa', 'inteira'], ['mascote', 'inteira'], ['citacao', 'inteira'], ['lendo', 'meia'], ['calendario', 'meia'], ['favoritos', 'inteira']]],
  numeros: ['Números', 'Meta, gráficos e calendário', [['pessoa', 'inteira'], ['meta', 'inteira'], ['indicadores', 'inteira'], ['meses', 'meia'], ['calendario', 'meia'], ['generos', 'inteira']]],
};
const ui = { ano: new Date().getFullYear(), todos: false, mes: -1, ultimoMes: new Date().getMonth(), periodo: false, busca: '', terminando: null, secao: 'inicio', modo: 'grade', editando: null, capa: '', editarHome: false, pulo: 0 };

/* ---------- utilidades ---------- */
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const livros = (n) => plural(n, 'livro', 'livros');
const mesDe = (d) => Number(d.slice(5, 7)) - 1;
const anoDe = (d) => Number(d.slice(0, 4));
const dataCurta = (d) => (d ? `${d.slice(8)}/${d.slice(5, 7)}` : '');
const decimal = (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const dias = (l) => Math.round((Date.parse(l.termino) - Date.parse(l.inicio)) / 864e5) + 1;
const concluidos = () => estado.livros.filter((l) => l.termino);
const lidos = () => concluidos().filter((l) => anoDe(l.termino) === ui.ano);
// Do mais recente ao mais antigo: anos com livros ou meta, o atual e o que está na tela.
const anos = () => [...new Set([...estado.livros.map((l) => anoDe(l.termino || l.inicio)), ...Object.keys(estado.config.metas).map(Number), new Date().getFullYear(), ui.ano])].sort((a, b) => b - a);
// Ano sem meta própria usa a do ano anterior mais próximo.
const semMeta = (ano) => estado.config.semMeta.includes(Number(ano)); // marcado como ano que não teve meta
const metaDe = (ano) => { if (semMeta(ano)) return 0; const m = estado.config.metas, k = Object.keys(m).map(Number).filter((a) => a <= ano); return k.length ? m[Math.max(...k)] : 0; }; // 0 = nenhuma meta definida
const passadosEmBranco = () => anos().filter((a) => a < new Date().getFullYear() && !estado.config.metas[a] && !semMeta(a));
const porAno = () => { const m = contar(concluidos().map((l) => ({ ano: anoDe(l.termino) })), 'ano'); return m.sort((a, b) => b[0] - a[0]); };
const seletorAno = (todos) => `<select class="ano" data-ano aria-label="Ano">${todos ? `<option value="0" ${ui.todos ? 'selected' : ''}>Todos os anos</option>` : ''}${anos().map((a) => `<option ${a === ui.ano && !(todos && ui.todos) ? 'selected' : ''}>${a}</option>`).join('')}</select>`;
const lendo = () => estado.livros.filter((l) => !l.termino).sort((a, b) => b.inicio.localeCompare(a.inicio));
const media = (ls) => {
  const n = ls.filter((l) => l.nota);
  return n.length ? decimal(n.reduce((s, l) => s + l.nota, 0) / n.length) : '–';
};
const contar = (ls, campo) => {
  const m = new Map();
  ls.forEach((l) => l[campo] && m.set(l[campo], (m.get(l[campo]) || 0) + 1));
  return [...m].sort((a, b) => b[1] - a[1]);
};
const porMes = () => MESES.map((_, i) => lidos().filter((l) => mesDe(l.termino) === i).length);

/* ---------- peças ---------- */
const icone = (d) => `<svg class="icone" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICONES = {
  esquerda: icone('<path d="m15 5-7 7 7 7"/>'), direita: icone('<path d="m9 5 7 7-7 7"/>'), abaixo: icone('<path d="m6 9 6 6 6-6"/>'),
  grade: icone('<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>'),
  lupa: icone('<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>'),
  alca: icone('<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/>'),
  tabela: icone('<path d="M4 6h16M4 12h16M4 18h16"/>'),
};
const cabeca = (titulo, sub, controles = '') => `<header class="cabeca"><div><h1>${titulo}</h1><p class="suave">${sub}</p></div>${controles ? `<div class="controles">${controles}</div>` : ''}</header>`;
const segmentos = (acao, rotulo, itens, atual) => `<div class="alternar" role="group" aria-label="${rotulo}">${itens.map(([k, t, nome]) => `<button type="button" data-acao="${acao}" data-id="${k}" aria-pressed="${k === atual}" ${nome ? `aria-label="${nome}" title="${nome}"` : ''}>${t}</button>`).join('')}</div>`;
// Sem imagem, a capa mostra a inicial do título, sem contar o artigo.
const inicial = (t) => (t.replace(/^(os?|as?|uma?)\s+/i, '').trim()[0] || '?').toUpperCase();
const capa = (l) => (l.capa ? `<img class="capa" src="${esc(l.capa)}" data-titulo="${esc(l.titulo)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
  : `<span class="capa tom${[...l.titulo].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 9973, 7) % 4}" aria-hidden="true">${esc(inicial(l.titulo))}</span>`);
// Capa que não carrega (link que saiu do ar, por exemplo) volta a mostrar a inicial.
document.addEventListener('error', (e) => { if (e.target.matches?.('img.capa')) e.target.outerHTML = capa({ titulo: e.target.dataset.titulo || '' }); }, true);
const notaTexto = (n) => n.toLocaleString('pt-BR');
const estrelas = (n) => (n ? `<span class="estrelas" style="--parte:${n * 20}%" role="img" aria-label="Nota ${notaTexto(n)} de 5">★★★★★</span>` : '<span class="suave">Sem nota</span>');
const cartaoLivro = (l, marca, mes) => `<button class="livro" type="button" data-acao="editar" data-id="${esc(l.id)}">${marca === undefined ? '' : `<span class="marca-mes ${mes === undefined ? '' : 'colorida'}" ${mes === undefined ? '' : `style="${corMes(mes)}"`}>${marca}</span>`}${capa(l)}<strong>${esc(l.titulo)}</strong><span class="suave">${esc(l.autor)}</span>${l.termino ? estrelas(l.nota) : '<span class="etiqueta">Lendo</span>'}</button>`;
const indicador = (rotulo, valor, extra = '') => `<div class="indicador"><span>${rotulo}</span><strong>${esc(valor)}</strong>${extra ? `<small>${esc(extra)}</small>` : ''}</div>`;
const vazio = (t) => `<p class="suave">${t}</p>`;
const barras = (itens, aviso = 'Ainda não há informação para mostrar.') => {
  if (!itens.some(([, n]) => n)) return vazio(aviso);
  const max = Math.max(...itens.map(([, n]) => n));
  return `<ul class="barras">${itens.map(([r, n]) => `<li><span>${esc(r)}</span><span>${n}</span><i><b style="width:${(n / max) * 100}%"></b></i></li>`).join('')}</ul>`;
};
const colunas = () => {
  const v = porMes(), max = Math.max(...v, 1);
  return `<ol class="colunas">${v.map((n, i) => `<li style="${corMes(i)}" data-dica="${MESES[i]}: ${livros(n)}"><span class="valor">${n || ''}</span><i style="height:${(n / max) * 150}px"></i><span class="rotulo" aria-label="${MESES[i]}: ${livros(n)}"><b>${MESES[i][0]}</b>${MESES[i].slice(1, 3)}</span></li>`).join('')}</ol>`;
};

/* ---------- telas ---------- */
const fileira = (ls, aviso) => (ls.length ? `<div class="fileira">${ls.map((l) => cartaoLivro(l)).join('')}</div>` : vazio(aviso));
// Os marcados como favoritos vêm primeiro; depois, os 5 estrelas mais recentes.
const favoritosDe = (ls) => ls.filter((l) => l.favorito || l.nota === 5).sort((a, b) => (b.favorito || 0) - (a.favorito || 0) || b.termino.localeCompare(a.termino));
const hora = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
function fala() {
  const l = lendo()[0], falta = metaDe(ui.ano) - lidos().length;
  return estado.config.fala || (l ? `Como está a leitura de ${l.titulo}?` : falta > 0 ? `Que tal começar um livro? ${falta === 1 ? 'Falta' : 'Faltam'} ${falta} para a meta.` : metaDe(ui.ano) ? 'Você alcançou a meta do ano!' : 'Que tal começar um livro?');
}
function calendario() {
  const h = new Date(), a = h.getFullYear(), m = h.getMonth(), total = new Date(a, m + 1, 0).getDate();
  const iso = (d) => `${a}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`, hoje = iso(h.getDate());
  const lido = (d) => d <= hoje && estado.livros.some((l) => l.inicio <= d && d <= (l.termino || hoje));
  const lista = Array.from({ length: total }, (_, i) => i + 1), n = lista.filter((d) => lido(iso(d))).length;
  return `<h2>${MESES[m]}</h2><div class="calendario" style="${corMes(m)}" role="img" aria-label="${plural(n, 'dia', 'dias')} com leitura em ${MESES[m].toLowerCase()}">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((x) => `<b>${x}</b>`).join('')}${lista.map((d) => `<span class="${lido(iso(d)) ? 'lido' : ''} ${iso(d) === hoje ? 'hoje' : ''}" ${d === 1 ? `style="grid-column:${new Date(a, m, 1).getDay() + 1}"` : ''}>${d}</span>`).join('')}</div><p class="suave">${plural(n, 'dia', 'dias')} com leitura em andamento</p>`;
}
const BLOCOS = {
  pessoa: ['Seu nome', () => `<div class="cartao pessoa"><img src="${esc(estado.config.mascote)}" alt=""><div><h2>Olá, ${esc(Planilha.conta().nome || 'leitor')}!</h2><p class="suave">${esc(estado.config.nome)}</p></div><button class="botao claro" type="button" data-acao="conta" data-faz="sair">Sair</button></div>`],
  relogio: ['Relógio', () => {
    const h = new Date().getHours();
    return `<div class="cartao relogio"><strong id="hora">${hora()}</strong><div><h2>${h < 5 || h >= 18 ? 'Boa noite' : h < 12 ? 'Bom dia' : 'Boa tarde'}</h2><p class="suave">${new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</p></div></div>`;
  }],
  mascote: ['Mascote', () => {
    const [, src, inteiro] = estado.config.mascotes.find((m) => m[1] === estado.config.mascote);
    return `<div class="cartao companhia"><img ${inteiro ? 'class="inteiro"' : ''} src="${esc(inteiro || src)}" alt="Mascote"><p>${esc(fala())}</p></div>`;
  }],
  citacao: ['Citação', () => {
    const c = estado.citacoes, q = c[(Math.floor(Date.now() / 864e5) + ui.pulo) % c.length];
    return q ? `<figure class="faixa citacao"><blockquote>${esc(q.texto)}</blockquote><figcaption>${esc(q.fonte)}</figcaption>${c.length > 1 ? '<button class="ligacao" type="button" data-acao="outra">Outra citação</button>' : ''}</figure>`
      : `<div class="faixa">${vazio('Adicione suas citações em Personalizar.')}</div>`;
  }],
  lendo: ['Lendo agora', () => {
    const atual = lendo(), l = atual[0];
    const terminei = (x) => `<button class="botao claro" type="button" data-acao="terminei" data-id="${esc(x.id)}" aria-label="Terminei ${esc(x.titulo)}">Terminei</button>`;
    return l ? `<div class="cartao lendo"><div class="atual"><button class="abrir" type="button" data-acao="editar" data-id="${esc(l.id)}" aria-label="Editar ${esc(l.titulo)}">${capa(l)}</button><div class="sobre-livro"><span class="sobre">Lendo agora</span><strong>${esc(l.titulo)}</strong><span>${esc(l.autor)}</span><small>Início em ${dataCurta(l.inicio)}${l.formato ? ` · ${esc(l.formato)}` : ''}</small>${terminei(l)}</div></div>
      ${atual.length > 1 ? `<ul class="outros">${atual.slice(1).map((x) => `<li><button class="ligacao" type="button" data-acao="editar" data-id="${esc(x.id)}">${esc(x.titulo)}</button>${terminei(x)}</li>`).join('')}</ul>` : ''}</div>`
      : `<div class="atual sem cartao"><strong>Nenhuma leitura em andamento</strong><button class="botao" type="button" data-acao="novo">Começar um livro</button></div>`;
  }],
  meta: ['Meta do ano', () => {
    const n = lidos().length, meta = metaDe(ui.ano), falta = meta - n;
    if (!meta) return `<div class="cartao metas"><h2>Leituras de ${ui.ano}</h2><p class="numero"><strong>${n}</strong> ${n === 1 ? 'livro' : 'livros'}</p>${semMeta(ui.ano) ? '<p class="suave">Ano sem meta</p>' : '<button class="botao claro" type="button" data-acao="irMetas">Definir meta do ano</button>'}</div>`;
    return `<div class="cartao metas"><h2>Meta de ${ui.ano}</h2><p class="numero"><strong>${n}</strong> de ${livros(meta)}</p>
      <div class="progresso" role="progressbar" aria-label="Progresso da meta" aria-valuemin="0" aria-valuemax="${meta}" aria-valuenow="${Math.min(n, meta)}"><b style="width:${Math.min(100, (n / meta) * 100)}%"></b></div><p class="suave">${falta > 0 ? `${falta === 1 ? 'Falta' : 'Faltam'} ${livros(falta)}` : 'Meta alcançada!'}</p></div>`;
  }],
  indicadores: ['Resumo do ano', () => {
    const ls = lidos();
    // Mostra os quatro primeiros que têm informação; gênero e formato podem estar em branco.
    const v = porMes(), maior = Math.max(...v), top = (campo) => contar(ls, campo)[0]?.[0];
    const itens = [['Livros no ano', ls.length], ['Nota média', media(ls)], ['Gênero mais lido', top('genero')], ['Formato favorito', top('formato')], ['Autor mais lido', top('autor')], ['Mês com mais livros', maior ? MESES[v.indexOf(maior)] : '']];
    return `<div class="cartao resumo">${itens.filter(([, x]) => x || x === 0).slice(0, 4).map(([r, x]) => indicador(r, x)).join('')}</div>`;
  }],
  meses: ['Livros por mês', () => `<div class="cartao"><h2>Livros por mês</h2>${colunas()}</div>`],
  generos: ['Por gênero', () => `<div class="cartao"><h2>Por gênero</h2>${barras(contar(lidos(), 'genero'), 'Preencha o gênero dos livros para ver este gráfico.')}</div>`],
  calendario: ['Calendário', () => `<div class="cartao">${calendario()}</div>`],
  recentes: ['Últimos lidos', () => `<div class="cartao"><h2>Últimos lidos</h2>${fileira(concluidos().sort((a, b) => b.termino.localeCompare(a.termino)).slice(0, 8), 'Os livros concluídos aparecem aqui.')}</div>`],
  anos: ['Todos os anos', () => `<div class="cartao"><h2>Todos os anos</h2>${barras(porAno())}</div>`],
  favoritos: ['Favoritos', () => `<div class="cartao"><h2>Favoritos do ano</h2>${fileira(favoritosDe(lidos()), 'Os livros com 5 estrelas aparecem aqui.')}</div>`],
};
const modelos = () => `<div class="modelos">${Object.entries(MODELOS).map(([k, [nome, desc, bl]]) => `<button type="button" data-acao="modelo" data-id="${k}" aria-pressed="${JSON.stringify(bl) === JSON.stringify(estado.config.home)}"><span class="miniatura" aria-hidden="true">${bl.map(([, w]) => `<i class="${w}"></i>`).join('')}</span><strong>${nome}</strong><small>${desc}</small></button>`).join('')}</div>`;

function painel() {
  const { home } = estado.config, ed = ui.editarHome, fora = Object.keys(BLOCOS).filter((k) => !home.some(([b]) => b === k));
  const barra = (id, w, i) => `<div class="ferramentas"><span class="alca" title="Arraste para mudar de lugar">${ICONES.alca}<strong>${BLOCOS[id][0]}</strong></span>
    <button type="button" data-acao="subir" data-id="${id}" aria-label="Mover ${BLOCOS[id][0]} para antes" ${i ? '' : 'disabled'}>↑</button>
    <button type="button" data-acao="descer" data-id="${id}" aria-label="Mover ${BLOCOS[id][0]} para depois" ${i < home.length - 1 ? '' : 'disabled'}>↓</button>
    <button type="button" class="largura" data-acao="largura" data-id="${id}" aria-label="Largura de ${BLOCOS[id][0]}: ${w}">${w === 'meia' ? 'Meia' : 'Inteira'}</button>
    <button type="button" data-acao="ocultar" data-id="${id}" aria-label="Ocultar ${BLOCOS[id][0]}">×</button></div>`;
  return `
  ${cabeca('Minhas leituras', `${livros(concluidos().length)} desde ${Math.min(...anos())}`, `${seletorAno()}<button class="botao ${ed ? '' : 'claro'}" type="button" data-acao="editarHome">${ed ? 'Concluir' : 'Editar página'}</button>`)}
  ${ed ? `<section class="cartao"><h2>Começar por um modelo</h2>${modelos()}
    <h2 class="depois">Blocos ocultos</h2>${fora.length ? `<div class="linha">${fora.map((k) => `<button class="botao claro" type="button" data-acao="mostrar" data-id="${k}">+ ${BLOCOS[k][0]}</button>`).join('')}</div>` : vazio('Todos os blocos já estão na página.')}</section>` : ''}
  <div class="blocos ${ed ? 'editando' : ''}">${home.map(([id, w], i) => `<section class="bloco ${w}" data-bloco="${id}" aria-label="${BLOCOS[id][0]}">${ed ? barra(id, w, i) : ''}<div class="conteudo" ${ed ? 'inert' : ''}>${BLOCOS[id][1]()}</div></section>`).join('') || vazio('Sua página está vazia. Toque em Editar página para escolher os blocos.')}</div>`;
}

function periodo() {
  const { ano, mes } = ui, inteiro = mes < 0, lista = anos(), v = porMes(), aberto = ui.periodo;
  ui.periodo = false;
  const seta = (acao, passo, nome, travada) => `<button class="seta" type="button" data-acao="${acao}" data-id="${passo}" aria-label="${nome}" ${travada ? 'disabled' : ''}>${ICONES[passo < 0 ? 'esquerda' : 'direita']}</button>`;
  const antes = ano <= Math.min(...lista), depois = ano >= Math.max(...lista), oQue = inteiro ? 'Ano' : 'Mês';
  return `<div class="periodo">${seta('passo', -1, `${oQue} anterior`, antes && mes <= 0)}
    <details ${aberto ? 'open' : ''}><summary><h1 ${inteiro ? '' : `class="com-mes" style="${corMes(mes)}"`}>${inteiro ? ano : `${MESES[mes]} <span>${ano}</span>`}</h1>${ICONES.abaixo}</summary>
      <div class="menu-periodo"><div class="menu-ano">${seta('anoMenu', -1, 'Ano anterior', antes)}<strong>${ano}</strong>${seta('anoMenu', 1, 'Próximo ano', depois)}</div>
        <div class="menu-meses">${MESES.map((m, i) => `<button type="button" data-acao="mes" data-id="${i}" aria-pressed="${i === mes}" aria-label="${m}: ${livros(v[i])}" style="${corMes(i)}">${m.slice(0, 3)}<small>${v[i] || '–'}</small></button>`).join('')}</div>
        <button class="botao claro" type="button" data-acao="mes" data-id="-1">Ver ${ano} inteiro</button></div></details>
    ${seta('passo', 1, inteiro ? 'Próximo ano' : 'Próximo mês', depois && (inteiro || mes === 11))}</div>`;
}

const semAcento = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Devolve título, resumo e livros da estante; a busca olha todos os anos.
function conteudoEstante() {
  const { ano, mes } = ui, inteiro = mes < 0, termo = semAcento(ui.busca.trim()); // mes -1 = ano todo
  const ref = (l) => l.termino || l.inicio;
  const noPeriodo = (l) => anoDe(ref(l)) === ano && (inteiro || mesDe(ref(l)) === mes);
  const lista = termo
    ? estado.livros.filter((l) => semAcento(`${l.titulo} ${l.autor}`).includes(termo)).sort((a, b) => ref(b).localeCompare(ref(a)))
    : estado.livros.filter(noPeriodo).sort((a, b) => mesDe(ref(a)) - mesDe(ref(b)) || a.inicio.localeCompare(b.inicio));
  const grupos = termo ? anos().map((a) => [a, lista.filter((l) => anoDe(ref(l)) === a)]) : MESES.map((nome, i) => [nome, lista.filter((l) => mesDe(ref(l)) === i), i]);
  const cheios = grupos.filter(([, ls]) => ls.length), rotular = termo || inteiro;
  const fim = lista.filter((l) => l.termino), abertos = lista.length - fim.length;
  const resumo = termo ? `${livros(lista.length)} em todos os anos`
    : livros(fim.length) + (fim.some((l) => l.nota) ? ` · nota média ${media(fim)}` : '') + (abertos ? ` · ${abertos} em leitura` : '');
  const linha = (l) => `<tr><td><button class="ligacao" type="button" data-acao="editar" data-id="${esc(l.id)}">${esc(l.titulo)}</button></td><td>${esc(l.autor)}</td><td>${dataCurta(l.inicio)}</td><td>${dataCurta(l.termino) || 'Em leitura'}</td><td>${esc(l.genero) || '–'}</td><td>${esc(l.formato) || '–'}</td><td>${l.termino ? estrelas(l.nota) : '–'}</td></tr>`;
  // O mês (ou o ano, na busca) aparece sobre o primeiro livro de cada grupo.
  const grade = () => `<div class="grade">${cheios.map(([nome, ls, m]) => ls.map((l, i) => cartaoLivro(l, rotular ? (i ? `<small>${m === undefined ? '' : nome}</small>` : nome) : undefined, m)).join('')).join('')}</div>`;
  const tabela = () => `<div class="cartao rolar"><table>
    <thead><tr><th>Livro</th><th>Autor</th><th>Início</th><th>Término</th><th>Gênero</th><th>Formato</th><th>Nota</th></tr></thead>
    ${cheios.map(([nome, ls, m]) => `<tbody>${rotular ? `<tr class="mes-tabela ${m === undefined ? '' : 'colorida'}" ${m === undefined ? '' : `style="${corMes(m)}"`}><th colspan="7" scope="rowgroup">${nome}</th></tr>` : ''}${ls.map(linha).join('')}</tbody>`).join('')}</table></div>`;
  const nada = () => `<div class="nada"><img src="${esc(estado.config.mascote)}" alt=""><h2>${termo ? `Nada encontrado para “${esc(ui.busca.trim())}”` : `Nenhum livro em ${inteiro ? ano : `${MESES[mes].toLowerCase()} de ${ano}`}`}</h2>${termo ? '<button class="botao claro" type="button" data-acao="limparBusca">Limpar busca</button>' : '<button class="botao" type="button" data-acao="novo">Adicionar livro</button>'}</div>`;
  return {
    titulo: `${termo ? '<h1>Busca</h1>' : periodo()}<p class="suave">${resumo}</p>`,
    corpo: !lista.length ? nada() : ui.modo === 'grade' ? grade() : tabela(),
  };
}
function estante() {
  const { titulo, corpo } = conteudoEstante();
  return `<header class="cabeca ${ui.busca.trim() ? 'buscando' : ''}"><div id="estante-titulo" aria-live="polite">${titulo}</div><div class="controles">
    <label class="busca">${ICONES.lupa}<input type="search" id="busca" aria-label="Buscar por título ou autor" placeholder="Buscar livro ou autor" value="${esc(ui.busca)}" autocomplete="off"></label>
    <div class="escopo">${segmentos('escopo', 'Período', [['mes', 'Mês'], ['ano', 'Ano todo']], ui.mes < 0 ? 'ano' : 'mes')}</div>
    ${segmentos('modo', 'Visualização', [['grade', ICONES.grade, 'Grade'], ['tabela', ICONES.tabela, 'Tabela']], ui.modo)}</div></header>
  <div id="estante-livros">${corpo}</div>`;
}
// Atualiza só os resultados, para o campo de busca não perder o cursor.
function buscar(texto) {
  ui.busca = texto;
  const { titulo, corpo } = conteudoEstante();
  $('#estante-titulo').innerHTML = titulo; $('#estante-livros').innerHTML = corpo;
  $('.cabeca').classList.toggle('buscando', !!texto.trim());
}

const larguraGrafico = () => (innerWidth <= 640 ? 340 : innerWidth <= 900 ? 700 : 960);
function ritmo() {
  const { ano } = ui, meta = metaDe(ano), hoje = new Date();
  const ate = ano < hoje.getFullYear() ? 12 : ano > hoje.getFullYear() ? 0 : hoje.getMonth() + 1;
  let s = 0; const ac = porMes().map((n) => (s += n)), max = Math.max(meta, s, 1);
  // Em telas menores o desenho é mais estreito, para o ano caber inteiro com letras legíveis.
  const L = larguraGrafico(), A = 240, passo = (L - 54) / 11, x = (i) => 34 + i * passo, y = (v) => 205 - (v / max) * 185;
  const marcas = [...new Set([0, Math.round(max / 2), max])];
  const reais = ac.slice(0, ate);
  return `<div class="rolar"><svg class="linhas" viewBox="0 0 ${L} ${A}" role="img" aria-label="Livros acumulados: ${s}${meta ? ` de uma meta de ${meta}` : ''}">
    ${marcas.map((m) => `<line class="guia" x1="34" x2="${L - 20}" y1="${y(m)}" y2="${y(m)}"/><text x="24" y="${y(m) + 4}" text-anchor="end">${m}</text>`).join('')}
    ${meta ? `<polyline class="alvo" points="${MESES.map((_, i) => `${x(i)},${y((meta * (i + 1)) / 12)}`).join(' ')}"/>` : ''}
    <polyline class="real" points="${reais.map((v, i) => `${x(i)},${y(v)}`).join(' ')}"/>
    ${reais.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="4"/>`).join('')}
    ${MESES.map((m, i) => `<text x="${x(i)}" y="230" text-anchor="middle">${m.slice(0, L < 400 ? 1 : 3)}</text><rect x="${x(i) - passo / 2}" y="0" width="${passo}" height="${A}" data-dica="${m}: ${[i < ate && livros(ac[i]), meta && `ritmo da meta ${Math.round((meta * (i + 1)) / 12)}`].filter(Boolean).join(', ') || '–'}"/>`).join('')}
  </svg></div><p class="legenda"><span><i></i>Lidos até o mês</span>${meta ? `<span><i class="tracejado"></i>Ritmo para a meta de ${meta}</span>` : ''}</p>`;
}

function estatisticas() {
  const t = ui.todos, ls = t ? concluidos() : lidos(), pa = porAno(), topo = [...pa].sort((a, b) => b[1] - a[1])[0], ord = [...ls].sort((a, b) => dias(a) - dias(b)), v = porMes(), melhor = v.indexOf(Math.max(...v));
  const favoritos = favoritosDe(ls);
  const rapido = ord[0], longo = ord[ord.length - 1];
  return `
  ${cabeca('Estatísticas', `${livros(ls.length)} ${ls.length === 1 ? 'concluído' : 'concluídos'}${t ? ' em todos os anos' : ` em ${ui.ano}`}`, seletorAno(true))}
  <section class="cartao resumo" aria-label="Ritmo de leitura">
    ${indicador('Tempo médio por livro', ls.length ? plural(Math.round(ls.reduce((s, l) => s + dias(l), 0) / ls.length), 'dia', 'dias') : '–')}
    ${indicador('Leitura mais rápida', rapido ? plural(dias(rapido), 'dia', 'dias') : '–', rapido?.titulo)}
    ${indicador('Leitura mais longa', longo ? plural(dias(longo), 'dia', 'dias') : '–', longo?.titulo)}
    ${t ? indicador('Ano com mais livros', topo ? topo[0] : '–', topo ? livros(topo[1]) : '') : indicador('Mês com mais livros', ls.length ? MESES[melhor] : '–', ls.length ? livros(v[melhor]) : '')}
  </section>
  <section class="cartao"><h2>${t ? 'Livros por ano' : `Ritmo de ${ui.ano}`}</h2>${t ? barras(pa) : ritmo()}</section>
  <section class="tres">
    <div class="cartao"><h2>Notas</h2>${barras([5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1, 0.5].map((n) => [`${notaTexto(n)} ${n > 1 ? 'estrelas' : 'estrela'}`, ls.filter((l) => l.nota === n).length]).filter(([, n]) => n))}</div>
    <div class="cartao"><h2>Formatos</h2>${barras(contar(ls, 'formato'))}</div>
    <div class="cartao"><h2>Autores mais lidos</h2>${barras(contar(ls, 'autor').slice(0, 5))}</div>
  </section>
  <section class="cartao"><h2>Favoritos</h2>${fileira(favoritos, 'Os livros com 5 estrelas aparecem aqui.')}</section>`;
}

function personalizar() {
  const c = estado.config;
  const lista = (campo, titulo, novo) => `<div class="cartao"><h2>${titulo}</h2><div class="linha">${c[campo].map((g, i) => `<span class="etiqueta grande">${esc(g)}<button type="button" data-acao="remover" data-campo="${campo}" data-id="${i}" aria-label="Remover ${esc(g)}" ${c[campo].length === 1 ? 'disabled' : ''}>×</button></span>`).join('')}</div>
    <form class="somar" data-campo="${campo}"><input name="valor" aria-label="${novo}" placeholder="${novo}" autocomplete="off"><button class="botao claro">Adicionar</button></form></div>`;
  const SECOES = {
    inicio: ['Página inicial', () => `<section class="cartao"><h2>Escolha um modelo</h2>${modelos()}</section>
      <section class="cartao convite"><div><h2>Do seu jeito</h2><p class="suave">Mostre, oculte e mude a ordem dos blocos vendo o resultado na hora.</p></div><button class="botao" type="button" data-acao="irEditar">Editar página</button></section>`],
    mascote: ['Mascote e citações', () => `<section class="cartao"><h2>Mascote</h2><div class="mascotes" role="group" aria-label="Mascote">${c.mascotes.map(([n, src], i) => `<button type="button" data-acao="mascote" data-id="${i}" aria-pressed="${c.mascote === src}"><img src="${esc(src)}" alt=""><span>${esc(n)}</span></button>`).join('')}
        <label class="enviar"><b aria-hidden="true">+</b>Enviar imagem<input type="file" id="novo-mascote" accept="image/*" class="oculto"></label></div>
        <div class="campos uma depois"><label>Fala do mascote<input data-config="fala" value="${esc(c.fala)}" maxlength="90" placeholder="Em branco, ele comenta suas leituras"></label></div></section>
      <section class="cartao"><h2>Citações</h2><ul class="citacoes">${estado.citacoes.map((q, i) => `<li><div><p>${esc(q.texto)}</p><small>${esc(q.fonte)}</small></div><button class="fechar" type="button" data-acao="removerCitacao" data-id="${i}" aria-label="Remover citação ${i + 1}">×</button></li>`).join('') || `<li>${vazio('Nenhuma citação ainda.')}</li>`}</ul>
        <form class="nova-citacao campos"><label class="largo">Nova citação<textarea name="texto" rows="2" maxlength="400" required></textarea></label><label>Autor e livro<input name="fonte" autocomplete="off"></label><button class="botao claro">Adicionar citação</button></form></section>`],
    aparencia: ['Aparência', () => `<section class="cartao"><h2>Cores</h2><div class="temas" role="group" aria-label="Temas prontos">${Object.entries(TEMAS).map(([k, r]) => `<button type="button" data-acao="tema" data-id="${k}" data-tema="${k}" aria-pressed="${c.tema === k && !Object.keys(c.cores).length}"><i></i><span>${r}</span></button>`).join('')}</div>
        <div class="titulo-cores"><h3>Suas cores</h3>${Object.keys(c.cores).length ? `<button class="ligacao" type="button" data-acao="limparCores">Voltar às cores do tema ${TEMAS[c.tema]}</button>` : ''}</div>
        <p class="dica">Troque só as que quiser. Escolher um tema pronto substitui todas.</p>
        <div class="cores-livres">${Object.entries(CORES).map(([k, [n, onde]]) => `<label><input type="color" data-cor="${k}" value="${corAtual(k)}"><span>${n}<small>${onde}</small></span></label>`).join('')}</div>
        <p class="dica alerta-cores" id="aviso-cores" role="status">${avisoCores()}</p></section>
      <section class="cartao"><h2>Cores dos meses</h2>${segmentos('coresMeses', 'Conjunto de cores', Object.entries(CORES_MESES).map(([k, [n]]) => [k, n]), Object.keys(CORES_MESES).find((k) => String(CORES_MESES[k][1]) === String(c.coresMeses)))}
        <div class="cores-meses">${MESES.map((m, i) => `<label>${m}<input type="color" data-mes="${i}" value="${c.coresMeses[i] || getComputedStyle(document.documentElement).getPropertyValue('--cor').trim()}"></label>`).join('')}</div></section>
      <section class="dois"><div class="cartao"><h2>Letra dos títulos</h2>${segmentos('fonte', 'Letra dos títulos', Object.entries(FONTES), c.fonte)}</div>
        <div class="cartao"><h2>Cantos</h2>${segmentos('cantos', 'Cantos', Object.entries(CANTOS), c.cantos)}</div></section>`],
    planner: ['Metas e listas', () => `<section class="cartao"><h2>Metas por ano</h2><div class="campos metas-ano">${[...new Set([new Date().getFullYear() + 1, ...anos()])].sort((a, b) => b - a).map((a) => `<div class="meta-ano"><label>${a}<input type="number" data-meta="${a}" min="1" max="999" value="${c.metas[a] ?? ''}" placeholder="${metaDe(a) || ''}" ${semMeta(a) ? 'disabled' : ''}></label><label class="marcar"><input type="checkbox" data-semmeta="${a}" aria-label="${a} sem meta" ${semMeta(a) ? 'checked' : ''}>Sem meta</label></div>`).join('')}</div>
      <p class="dica depois">Um ano em branco usa a meta do ano anterior. Marque “Sem meta” nos anos que não tiveram uma.</p>${passadosEmBranco().length > 1 ? `<button class="ligacao" type="button" data-acao="semMetaPassados">Marcar “Sem meta” nos ${passadosEmBranco().length} anos passados em branco</button>` : ''}</section>
      <section class="dois">${lista('generos', 'Gêneros', 'Novo gênero')}${lista('formatos', 'Formatos', 'Novo formato')}</section>
      <section><div class="cartao"><h2>Nome do planner</h2><div class="campos uma"><label><input data-config="nome" aria-label="Nome do planner" value="${esc(c.nome)}" maxlength="40"></label></div><p class="dica depois">Aparece abaixo do seu nome, na página inicial.</p></div></section>`],
    planilha: ['Conta', () => Conta.secao()],
  };
  return `${cabeca('Personalizar', 'Deixe o planner com a sua cara')}
  <div class="abas" role="group" aria-label="Seções">${Object.entries(SECOES).map(([k, [nome]]) => `<button type="button" data-acao="secao" data-id="${k}" aria-pressed="${ui.secao === k}">${nome}</button>`).join('')}</div>
  ${SECOES[ui.secao][1]()}`;
}

/* ---------- navegação ---------- */
const ROTAS = { painel: [painel, 'Início'], estante: [estante, 'Estante'], estatisticas: [estatisticas, 'Estatísticas'], personalizar: [personalizar, 'Personalizar'], admin: [() => Admin.tela(), 'Administração'], entrar: [() => Conta.entrada(), 'Entrar'] };
// Sem conta, só existe a entrada. O administrador só tem a administração, e quem não é administrador não chega nela.
// O script confere isso de novo a cada pedido.
const rota = () => {
  if (!Planilha.conta()) return 'entrar';
  const r = location.hash.replace('#/', '').split('/')[0], admin = Planilha.conta().papel === 'admin';
  if (admin) return r === 'entrar' ? r : 'admin';
  return Object.hasOwn(ROTAS, r) && r !== 'admin' ? r : 'painel';
};
function cabecalho() {
  const c = estado.config;
  document.documentElement.dataset.tema = c.tema; aplicarCores(c.cores);
  document.documentElement.dataset.fonte = c.fonte; document.documentElement.dataset.cantos = c.cantos;
  document.body.dataset.rota = rota();
  Planilha.observar();
  if (Planilha.conta() && !ui.abrindo && !ui.carregando && $('#barra-salvar').hidden) localStorage.setItem('bookie-aparencia', JSON.stringify({ tema: c.tema, fonte: c.fonte, estilo: document.documentElement.style.cssText }));
  document.title = `${ROTAS[rota()][1]} · Bookie`;
}
function desenhar() {
  const foco = tela.contains(document.activeElement) ? document.activeElement.dataset : null;
  const rolagem = $('.abas')?.scrollLeft;
  cabecalho();
  // Enquanto os dados da planilha não chegam, só a abertura aparece: nada de mostrar dados antigos e trocar depois.
  const semDados = ui.carregando && !['personalizar', 'entrar'].includes(rota()), falhou = $('#situacao').dataset.estado === 'erro';
  const espera = ui.abrindo || (semDados && !falhou);
  $('#abertura').classList.toggle('fora', !espera); $('.topo').inert = espera;
  tela.innerHTML = espera ? '' : semDados ? '<div class="nada" role="alert"><h2>Não consegui buscar suas leituras</h2><div class="linha"><button class="botao" type="button" data-acao="tentar">Tentar de novo</button><button class="botao claro" type="button" data-acao="irPlanilha">Ver conexão</button></div></div>' : ROTAS[rota()][0]();
  document.querySelectorAll('.menu a').forEach((a) => (a.hash === `#/${rota()}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  if (rolagem) $('.abas') && ($('.abas').scrollLeft = rolagem);
  // A aba aberta fica sempre inteira à vista, mesmo quando as abas não cabem na tela.
  const abas = $('.abas'), aba = abas?.querySelector('[aria-pressed="true"]');
  if (aba) { const r = aba.getBoundingClientRect(), q = abas.getBoundingClientRect(); if (r.right > q.right - 32 || r.left < q.left + 32) abas.scrollLeft += r.left - q.left - (q.width - r.width) / 2; }
  if (foco?.acao) [...tela.querySelectorAll('[data-acao]')].find((e) => e.dataset.acao === foco.acao && e.dataset.id === foco.id)?.focus({ preventScroll: true });
}
let larguraAntes = larguraGrafico();
addEventListener('resize', () => { if (larguraAntes !== (larguraAntes = larguraGrafico()) && rota() === 'estatisticas') desenhar(); });
addEventListener('hashchange', () => { ui.busca = ''; desenhar(); scrollTo(0, 0); tela.focus({ preventScroll: true }); });

/* ---------- formulário ---------- */
// Reduz a imagem até caber em uma célula da planilha. A capa vira JPEG; o mascote mantém a transparência.
async function reduzir(origem, lado, transparente) {
  const im = new Image(); im.src = origem; await im.decode();
  const [l, a] = [im.naturalWidth || 400, im.naturalHeight || 400], tela = document.createElement('canvas');
  for (let escala = Math.min(1, lado / Math.max(l, a)); ; escala *= 0.8) {
    tela.width = Math.max(1, Math.round(l * escala)); tela.height = Math.max(1, Math.round(a * escala));
    const t = tela.getContext('2d');
    if (!transparente) { t.fillStyle = '#fff'; t.fillRect(0, 0, tela.width, tela.height); }
    t.drawImage(im, 0, 0, tela.width, tela.height);
    const url = tela.toDataURL(transparente ? 'image/webp' : 'image/jpeg', transparente ? 0.82 : 0.75);
    if (url.length < 40000) return url;
  }
}
const lerImagem = (arq, lado, transparente, pronto) => {
  if (!arq?.type.startsWith('image/')) return;
  const r = new FileReader();
  r.onload = () => reduzir(r.result, lado, transparente).then(pronto, () => avisar('Não consegui abrir essa imagem.'));
  r.readAsDataURL(arq);
};
const previa = () => { $('#previa').innerHTML = capa({ capa: ui.capa, titulo: form.titulo.value, autor: form.autor.value }); };
const hojeISO = () => { const h = new Date(); return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`; };
const situar = () => { const lido = form.situacao.value === 'lido'; $('#campo-termino').hidden = !lido; $('#campo-nota').hidden = !lido; form.inicio.parentElement.classList.toggle('largo', !lido); };
// Cada estrela tem duas metades clicáveis, para notas como 4,5.
const campoNota = (atual) => Array.from({ length: 11 }, (_, i) => i / 2).map((n) => {
  const r = n ? `${notaTexto(n)} ${n > 1 ? 'estrelas' : 'estrela'}` : 'Sem nota';
  return `<label class="${!n ? 'sem-nota' : n % 1 ? 'esq' : 'dir'}" title="${r}"><input type="radio" name="nota" value="${n}" aria-label="${r}" ${n === atual ? 'checked' : ''}><span aria-hidden="true">${n ? '★' : r}</span></label>`;
}).join('');
const fim = $('#terminar'), formFim = $('#form-terminar');
function terminar(id) {
  const l = estado.livros.find((x) => x.id === id);
  ui.terminando = id; $('#terminar-livro').textContent = l.titulo; $('#erro-terminar').textContent = '';
  $('#notas-terminar').innerHTML = campoNota(0); formFim.termino.value = hojeISO();
  fim.showModal();
}
formFim.addEventListener('submit', (e) => {
  e.preventDefault();
  const l = estado.livros.find((x) => x.id === ui.terminando), d = formFim.termino.value;
  if (!d || d < l.inicio) { $('#erro-terminar').textContent = d ? `O término não pode ser antes do início (${dataCurta(l.inicio)}).` : 'Informe a data de término.'; formFim.termino.focus(); return; }
  l.termino = d; l.nota = Number(formFim.nota.value); Planilha.salvarLivro(l);
  fim.close(); desenhar(); avisar(`${l.titulo} foi para os lidos.`);
});
let relogioAviso;
function avisar(texto) {
  const a = $('#aviso'); a.textContent = texto; a.classList.add('visivel');
  clearTimeout(relogioAviso); relogioAviso = setTimeout(() => a.classList.remove('visivel'), 4000);
}
function abrir(id) {
  const l = estado.livros.find((x) => x.id === id);
  ui.editando = l ? id : null; ui.capa = l?.capa || '';
  form.reset(); $('#erro').textContent = '';
  // Um gênero removido em Personalizar continua disponível nos livros que já o usam.
  const opcoes = (lista, atual) => ['', ...new Set([...lista, ...(atual ? [atual] : [])])].map((o) => `<option value="${esc(o)}">${esc(o) || 'Não informado'}</option>`).join('');
  form.genero.innerHTML = opcoes(estado.config.generos, l?.genero);
  form.formato.innerHTML = opcoes(estado.config.formatos, l?.formato);
  $('#notas').innerHTML = campoNota(l?.nota || 0);
  if (l) ['titulo', 'autor', 'inicio', 'termino', 'genero', 'formato'].forEach((k) => { form[k].value = l[k]; });
  $('#janela-titulo').textContent = l ? 'Editar livro' : 'Novo livro';
  $('#excluir').hidden = !l;
  form.situacao.value = l?.termino ? 'lido' : 'lendo';
  if (!l) form.inicio.value = hojeISO();
  // Num livro que já existe, a busca troca só a capa: título e autor ficam como a pessoa escreveu.
  $('#achar-rotulo').textContent = l ? 'Buscar capa' : 'Buscar livro'; form.achar.value = l ? `${l.titulo} ${l.autor}`.trim() : '';
  mostrarAchados([]); ui.buscaLivro = 0;
  previa(); situar(); janela.showModal(); (l ? form.titulo : form.achar).focus();
}
function mostrarAchados(lista, aviso = '') {
  ui.achados = lista; $('#achar-aviso').textContent = aviso;
  $('#achados').innerHTML = lista.map((l, i) => `<button type="button" data-acao="usarAchado" data-id="${i}">${capa({ capa: l.miniatura, titulo: l.titulo })}<span><strong>${esc(l.titulo)}</strong><span class="suave">${esc([l.autor, l.editora].filter(Boolean).join(' · '))}</span></span></button>`).join('');
}
async function achar() {
  const texto = form.achar.value.trim(), botao = $('[data-acao="achar"]'), vez = ui.buscaLivro = Date.now();
  if (texto.length < 2) { mostrarAchados([], 'Escreva o título, o autor ou o ISBN.'); form.achar.focus(); return; }
  mostrarAchados([], 'Buscando edições brasileiras…'); botao.disabled = true;
  let lista = [], aviso;
  try {
    lista = await Busca.procurar(texto);
    const l = ui.editando && estado.livros.find((x) => x.id === ui.editando);
    if (!lista.length && l && texto === `${l.titulo} ${l.autor}`.trim()) lista = await Busca.procurar(l.titulo);
    if (ui.editando) lista = lista.filter((x) => x.capa);
    aviso = lista.length ? `${ui.editando ? 'Toque na capa certa.' : 'Toque no livro certo.'} Dados da Open Library.`
      : ui.editando ? 'Não encontrei capa de edição brasileira. Tente só o título ou escolha uma foto.' : 'Não encontrei edição brasileira. Confira a grafia, acrescente o autor ou preencha à mão.';
  } catch { aviso = 'Não consegui buscar agora. Tente de novo ou preencha à mão.'; }
  botao.disabled = false;
  if (vez === ui.buscaLivro) mostrarAchados(lista, aviso);
}
function usarAchado(l) {
  if (!ui.editando) { form.titulo.value = l.titulo; form.autor.value = l.autor; }
  ui.capa = l.capa || (ui.editando ? ui.capa : ''); form.arquivo.value = ''; previa();
  mostrarAchados([], ui.editando ? 'Capa trocada. Falta salvar.' : l.capa ? 'Preenchido. Confira antes de salvar.' : 'Preenchido, mas sem capa. Se quiser, escolha uma foto.');
  form.titulo.focus({ preventScroll: true }); janela.scrollTop = 0;
}
form.achar.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (!$('[data-acao="achar"]').disabled) achar(); } });
form.addEventListener('input', (e) => { if (['titulo', 'autor'].includes(e.target.name)) previa(); if (e.target.name === 'situacao') { situar(); if (!form.termino.value) form.termino.value = hojeISO(); } });
form.arquivo.addEventListener('change', (e) => lerImagem(e.target.files[0], 300, false, (d) => { ui.capa = d; previa(); }));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = Object.fromEntries(['titulo', 'autor', 'inicio', 'termino', 'genero', 'formato'].map((k) => [k, form[k].value.trim()]));
  const lido = form.situacao.value === 'lido';
  if (!lido) v.termino = '';
  const falha = !v.titulo ? ['titulo', 'Escreva o nome do livro.'] : !v.inicio ? ['inicio', 'Informe a data de início.']
    : lido && !v.termino ? ['termino', 'Informe a data de término.'] : lido && v.termino < v.inicio ? ['termino', 'O término não pode ser antes do início.'] : null;
  if (falha) { $('#erro').textContent = falha[1]; form[falha[0]].focus(); return; }
  const l = { ...estado.livros.find((x) => x.id === ui.editando), ...v, nota: v.termino ? Number(form.nota.value) : 0, capa: ui.capa, id: ui.editando || `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` };
  if (ui.editando) estado.livros = estado.livros.map((x) => (x.id === l.id ? l : x)); else estado.livros.push(l);
  Planilha.salvarLivro(l);
  const novo = !ui.editando, d = l.termino || l.inicio;
  janela.close();
  if (novo) { ui.busca = ''; if (ui.mes >= 0) ui.mes = mesDe(d); ui.ano = anoDe(d); if (rota() !== 'estante') { location.hash = '#/estante'; return; } }
  desenhar();
});

/* ---------- ações ---------- */
function mover(id, passo) {
  const h = estado.config.home, i = h.findIndex(([b]) => b === id);
  [h[i], h[i + passo]] = [h[i + passo], h[i]]; desenhar();
}
const ACOES = {
  achar, usarAchado: (d) => usarAchado(ui.achados[d.id]),
  novo: () => abrir(), editar: (d) => abrir(d.id), fechar: () => { janela.close(); fim.close(); }, terminei: (d) => terminar(d.id),
  excluir: () => { if (confirm('Excluir este livro?')) { estado.livros = estado.livros.filter((l) => l.id !== ui.editando); Planilha.excluirLivro(ui.editando); janela.close(); desenhar(); } },
  mes: (d) => { ui.mes = Number(d.id); if (ui.mes >= 0) ui.ultimoMes = ui.mes; desenhar(); tela.querySelector('summary')?.focus(); },
  limparBusca: () => { ui.busca = ''; desenhar(); $('#busca').focus(); },
  escopo: (d) => { ui.mes = d.id === 'ano' ? -1 : ui.ultimoMes; desenhar(); },
  passo: (d) => {
    if (ui.mes < 0) ui.ano += Number(d.id);
    else { const n = ui.ano * 12 + ui.mes + Number(d.id); ui.ano = Math.floor(n / 12); ui.mes = ui.ultimoMes = n % 12; }
    desenhar();
  },
  anoMenu: (d) => { ui.ano += Number(d.id); ui.periodo = true; desenhar(); },
  secao: (d) => { ui.secao = d.id; desenhar(); scrollTo(0, 0); },
  modo: (d) => { ui.modo = d.id; desenhar(); },
  coresMeses: (d) => { estado.config.coresMeses = [...CORES_MESES[d.id][1]]; desenhar(); },
  tema: (d) => { estado.config.tema = d.id; estado.config.cores = {}; desenhar(); },
  limparCores: () => { estado.config.cores = {}; desenhar(); tela.querySelector('[data-cor]').focus({ preventScroll: true }); },
  fonte: (d) => { estado.config.fonte = d.id; desenhar(); },
  cantos: (d) => { estado.config.cantos = d.id; desenhar(); },
  mascote: (d) => { estado.config.mascote = estado.config.mascotes[d.id][1]; desenhar(); },
  outra: () => { ui.pulo++; desenhar(); },
  removerCitacao: (d) => { estado.citacoes.splice(Number(d.id), 1); desenhar(); },
  editarHome: () => { ui.editarHome = !ui.editarHome; desenhar(); },
  irPlanilha: () => { ui.secao = 'planilha'; if (rota() === 'personalizar') desenhar(); else location.hash = '#/personalizar'; },
  adm: (d) => Admin.acao(d), conta: (d) => Conta.acao(d),
  salvarTudo: () => Planilha.salvar(), descartarTudo: () => Planilha.descartar(),
  atualizar: () => Planilha.atualizar(),
  tentar: () => { Planilha.atualizar(); desenhar(); }, abrirCopia: () => mostrarPagina(),
  semMetaPassados: () => { estado.config.semMeta.push(...passadosEmBranco()); desenhar(); },
  irMetas: () => { ui.secao = 'planner'; location.hash = '#/personalizar'; },
  irEditar: () => { ui.editarHome = true; location.hash = '#/painel'; },
  modelo: (d) => { estado.config.home = structuredClone(MODELOS[d.id][2]); desenhar(); },
  mostrar: (d) => { estado.config.home.push([d.id, 'meia']); desenhar(); },
  ocultar: (d) => { estado.config.home = estado.config.home.filter(([b]) => b !== d.id); desenhar(); },
  largura: (d) => { const b = estado.config.home.find(([x]) => x === d.id); b[1] = b[1] === 'meia' ? 'inteira' : 'meia'; desenhar(); },
  subir: (d) => mover(d.id, -1), descer: (d) => mover(d.id, 1),
  remover: (d) => { estado.config[d.campo].splice(Number(d.id), 1); desenhar(); },
};
const fecharPeriodo = () => { const d = tela.querySelector('.periodo details[open]'); if (d) d.open = false; return d; };
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharPeriodo()?.querySelector('summary').focus(); });
document.addEventListener('click', (e) => { if (!e.target.closest('.periodo details')) fecharPeriodo(); const b = e.target.closest('[data-acao]'); if (b) ACOES[b.dataset.acao](b.dataset); });
tela.addEventListener('input', (e) => {
  if (e.target.id === 'busca') return buscar(e.target.value);
  // Mostra a cor no site inteiro enquanto ela é escolhida.
  const k = e.target.dataset.cor;
  if (k) { estado.config.cores = { ...estado.config.cores, [k]: e.target.value }; aplicarCores(estado.config.cores); $('#aviso-cores').textContent = avisoCores(); }
});
tela.addEventListener('submit', (e) => {
  e.preventDefault();
  if (['form-entrar', 'form-senha'].includes(e.target.id)) return Conta.enviar(e.target);
  if (e.target.matches('.nova-citacao')) {
    const texto = e.target.texto.value.trim();
    if (texto) { estado.citacoes.push({ texto, fonte: e.target.fonte.value.trim() }); desenhar(); }
    return;
  }
  const campo = e.target.dataset.campo, v = e.target.valor.value.trim();
  if (v && !estado.config[campo].some((x) => x.toLowerCase() === v.toLowerCase())) { estado.config[campo].push(v); desenhar(); tela.querySelector(`form[data-campo="${campo}"] input`).focus(); }
});
tela.addEventListener('change', (e) => {
  if (e.target.id === 'novo-mascote') return lerImagem(e.target.files[0], 400, true, (d) => { estado.config.mascotes = [...estado.config.mascotes.filter((m) => m[0] !== 'Meu mascote'), ['Meu mascote', d]]; estado.config.mascote = d; desenhar(); });
  if ('ano' in e.target.dataset) {
    const a = Number(e.target.value); ui.todos = !a; if (a) ui.ano = a;
    desenhar(); tela.querySelector('[data-ano]').focus(); return;
  }
  if (e.target.dataset.mes) { estado.config.coresMeses[e.target.dataset.mes] = e.target.value; return desenhar(); }
  if (e.target.dataset.cor) { const k = e.target.dataset.cor; desenhar(); tela.querySelector(`[data-cor="${k}"]`).focus({ preventScroll: true }); return; }
  const anoSem = e.target.dataset.semmeta;
  if (anoSem) {
    const c = estado.config; c.semMeta = c.semMeta.filter((a) => a !== Number(anoSem));
    if (e.target.checked) { c.semMeta.push(Number(anoSem)); delete c.metas[anoSem]; }
    desenhar(); tela.querySelector(`[data-semmeta="${anoSem}"]`).focus({ preventScroll: true }); return;
  }
  const anoMeta = e.target.dataset.meta;
  if (anoMeta) {
    if (!e.target.value) delete estado.config.metas[anoMeta];
    else if (e.target.checkValidity()) estado.config.metas[anoMeta] = Math.round(Number(e.target.value));
    return desenhar();
  }
  const k = e.target.dataset.config; if (!k) return;
  if (k === 'nome') estado.config.nome = e.target.value.trim() || 'Planner Literário';
  else if (k === 'fala') estado.config.fala = e.target.value.trim();
  e.target.value = estado.config[k]; cabecalho();
});
/* ---------- arrastar blocos ---------- */
// O destino fica destacado e a ordem só muda ao soltar: o bloco assume o lugar do destacado.
let arraste = null;
function passoArraste() {
  if (!arraste) return;
  const { bloco, x, y } = arraste;
  if (y < 90) scrollBy(0, -10); else if (y > innerHeight - 90) scrollBy(0, 10);
  const alvo = document.elementFromPoint(x, y)?.closest('.bloco');
  if (alvo !== arraste.alvo) {
    arraste.alvo?.classList.remove('destino'); arraste.alvo = alvo;
    if (alvo && alvo !== bloco) alvo.classList.add('destino');
  }
  flutuante.hidden = false; flutuante.textContent = BLOCOS[bloco.dataset.bloco][0];
  flutuante.style.left = `${Math.min(x + 14, innerWidth - flutuante.offsetWidth - 8)}px`; flutuante.style.top = `${y + 14}px`;
  requestAnimationFrame(passoArraste);
}
function soltar(valeu) {
  if (!arraste) return;
  const { bloco, x, y } = arraste, alvo = document.elementFromPoint(x, y)?.closest('.bloco'), h = estado.config.home;
  arraste = null; flutuante.hidden = true;
  if (valeu && alvo && alvo !== bloco) {
    const de = h.findIndex(([b]) => b === bloco.dataset.bloco), ate = h.findIndex(([b]) => b === alvo.dataset.bloco);
    h.splice(ate, 0, ...h.splice(de, 1));
  }
  desenhar();
}
tela.addEventListener('pointerdown', (e) => {
  const bloco = e.button === 0 && e.target.closest('.alca')?.closest('.bloco');
  if (!bloco) return;
  e.preventDefault(); bloco.classList.add('arrastando');
  arraste = { bloco, alvo: null, x: e.clientX, y: e.clientY }; passoArraste();
});
document.addEventListener('pointermove', (e) => { if (arraste) { arraste.x = e.clientX; arraste.y = e.clientY; } });
document.addEventListener('pointerup', (e) => { if (arraste) { arraste.x = e.clientX; arraste.y = e.clientY; soltar(true); } });
document.addEventListener('pointercancel', () => soltar(false));

const flutuante = $('#dica-grafico');
document.addEventListener('pointermove', (e) => {
  if (arraste) return;
  const alvo = e.target.closest?.('[data-dica]'); flutuante.hidden = !alvo; if (!alvo) return;
  flutuante.textContent = alvo.dataset.dica;
  flutuante.style.left = `${Math.max(8, Math.min(e.clientX + 12, innerWidth - flutuante.offsetWidth - 8))}px`; flutuante.style.top = `${e.clientY - 40}px`;
});
// Abertura: espera a planilha. Sem resposta, mostra a cópia deste aparelho; se demorar, a pessoa pode abrir a cópia.
function mostrarPagina() { if (!ui.abrindo) return; ui.abrindo = false; $('#demora').hidden = true; desenhar(); }
Planilha.abrir().then(async () => {
  const conta = Planilha.conta();
  if (!conta || conta.papel === 'admin') return desenhar();
  ui.abrindo = true; desenhar();
  const relogio = setTimeout(() => { $('#demora').hidden = ui.carregando; }, 8000);
  await Planilha.atualizar().catch(() => {});
  clearTimeout(relogio);
  const naCopia = ui.abrindo && !ui.carregando && $('#situacao').dataset.estado === 'erro';
  mostrarPagina();
  if (naCopia) avisar(`${$('#situacao').textContent}: estes são os dados salvos neste aparelho.`);
});
setInterval(() => { const h = $('#hora'); if (h) h.textContent = hora(); }, 10000);
