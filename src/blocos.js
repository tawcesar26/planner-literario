// Blocos da página inicial e os modelos prontos.
import { corMes } from './aparencia.js';
import { anoPlano, anos, concluidos, contar, favoritosDe, leituras, lendo, lidos, media, metaTotal, metaDe, planejados, porAno, porMes, porPrazo, quero, ritmoHoje, semMeta } from './calculos.js';
import { estado, ui } from './dados/estado.js';
import { Banco } from './dados/banco.js';
import { barraLeitura, barras, capa, cartaoLivro, colunas, fileira, indicador, itemLivro, vazio } from './pecas.js';
import { anoDe, dataComAno, esc, hora, livros, mesDe, MESES, plural } from './util.js';

export const MODELOS = {
  companhia: ['Companhia', 'Mascote, leitura atual e meta', [['mascote', 'inteira'], ['lendo', 'meia'], ['meta', 'meia'], ['plano', 'inteira'], ['quero', 'inteira'], ['citacao', 'inteira']]],
  completo: ['Completo', 'Um pouco de tudo', [['pessoa', 'inteira'], ['mascote', 'meia'], ['citacao', 'meia'], ['lendo', 'meia'], ['meta', 'meia'], ['indicadores', 'inteira'], ['meses', 'meia'], ['generos', 'meia']]],
  leitor: ['Leitor', 'Relógio, leitura atual e capas', [['pessoa', 'inteira'], ['relogio', 'inteira'], ['lendo', 'meia'], ['citacao', 'meia'], ['recentes', 'inteira']]],
  aconchego: ['Aconchego', 'Mascote, citação e favoritos', [['pessoa', 'inteira'], ['mascote', 'inteira'], ['citacao', 'inteira'], ['lendo', 'meia'], ['calendario', 'meia'], ['favoritos', 'inteira']]],
  numeros: ['Números', 'Meta, gráficos e calendário', [['pessoa', 'inteira'], ['meta', 'inteira'], ['indicadores', 'inteira'], ['meses', 'meia'], ['calendario', 'meia'], ['generos', 'inteira']]],
};
// O que o mascote tem a dizer, em ordem. Tocar nele passa para a próxima; a fala escrita em Personalizar vale sozinha.
function falas() {
  if (estado.config.fala) return [estado.config.fala];
  const [l, ...outros] = lendo(), [proximo] = quero().sort(porPrazo), meta = metaTotal(ui.ano), falta = meta - lidos().length, parado = outros.findLast((x) => Date.now() - Date.parse(x.inicio) > 60 * 864e5);
  return [
    l?.pagina && l.paginas > l.pagina ? `${l.paginas - l.pagina === 1 ? 'Falta 1 página' : `Faltam ${l.paginas - l.pagina} páginas`} para terminar ${l.titulo}!` : l ? `Como está a leitura de ${l.titulo}?` : proximo ? `Que tal começar ${proximo.titulo}?` : 'Que tal começar um livro?',
    meta && (falta > 0 ? `Mais ${livros(falta)} e a meta de ${ui.ano} é sua.` : 'Você alcançou a meta do ano!'),
    parado && `${parado.titulo} espera desde ${MESES[mesDe(parado.inicio)].toLowerCase()} de ${anoDe(parado.inicio)}. Vamos voltar?`,
  ].filter(Boolean);
}
export const falaAtual = () => { const f = falas(); return f[ui.fala % f.length]; };
// Número do dia no fuso da pessoa, para a citação trocar à meia-noite.
const diaDeHoje = () => Math.floor(Date.now() / 864e5 - new Date().getTimezoneOffset() / 1440);
function calendario() {
  const h = new Date(), a = h.getFullYear(), m = h.getMonth(), total = new Date(a, m + 1, 0).getDate();
  const iso = (d) => `${a}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`, hoje = iso(h.getDate());
  const todas = leituras().filter((l) => l.termino || !estado.livros.some((x) => x.id === l.id && x.inicio !== l.inicio)); // sem as leituras interrompidas
  const lido = (d) => d <= hoje && todas.some((l) => l.inicio <= d && d <= (l.termino || hoje));
  const lista = Array.from({ length: total }, (_, i) => i + 1), n = lista.filter((d) => lido(iso(d))).length;
  return `<h2>${MESES[m]}</h2><div class="calendario" style="${corMes(m)}" role="img" aria-label="${plural(n, 'dia', 'dias')} com leitura em ${MESES[m].toLowerCase()}">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((x) => `<b>${x}</b>`).join('')}${lista.map((d) => `<span class="${lido(iso(d)) ? 'lido' : ''} ${iso(d) === hoje ? 'hoje' : ''}" ${d === 1 ? `style="grid-column:${new Date(a, m, 1).getDay() + 1}"` : ''}>${d}</span>`).join('')}</div><p class="suave">${plural(n, 'dia', 'dias')} com leitura em andamento</p>`;
}
export const BLOCOS = {
  pessoa: ['Seu nome', () => `<div class="cartao pessoa"><img src="${esc(estado.config.mascote)}" alt=""><div><h2>Olá, ${esc(Banco.conta().nome)}!</h2><p class="suave">${esc(estado.config.nome)}</p></div></div>`],
  relogio: ['Relógio', () => {
    const h = new Date().getHours();
    return `<div class="cartao relogio"><strong id="hora">${hora()}</strong><div><h2>${h < 5 || h >= 18 ? 'Boa noite' : h < 12 ? 'Bom dia' : 'Boa tarde'}</h2><p class="suave">${new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</p></div></div>`;
  }],
  mascote: ['Mascote', () => {
    const [, src, inteiro] = estado.config.mascotes.find((m) => m[1] === estado.config.mascote);
    const img = `<img ${inteiro ? 'class="inteiro"' : ''} src="${esc(inteiro || src)}" alt="Mascote">`;
    return `<div class="cartao companhia">${falas().length > 1 ? `<button type="button" data-acao="conversar" aria-label="Ouvir outra fala do mascote">${img}</button>` : img}<p role="status">${esc(falaAtual())}</p></div>`;
  }],
  citacao: ['Citação', () => {
    const c = estado.citacoes, q = c[(diaDeHoje() + ui.pulo) % c.length];
    return q ? `<figure class="cartao citacao"><blockquote>${esc(q.texto)}</blockquote><figcaption>${esc(q.fonte)}</figcaption>${c.length > 1 ? '<button class="ligacao" type="button" data-acao="outra">Outra citação</button>' : ''}</figure>`
      : `<div class="faixa">${vazio('Adicione suas citações em Personalizar.')}</div>`;
  }],
  lendo: ['Lendo agora', () => {
    const atual = lendo(), l = atual[0];
    const terminei = (x) => `<button class="botao claro" type="button" data-acao="terminei" data-id="${esc(x.id)}" aria-label="Terminei ${esc(x.titulo)}">Terminei</button>`;
    return l ? `<div class="cartao lendo"><div class="atual"><button class="abrir" type="button" data-acao="livro" data-id="${esc(l.id)}" aria-label="Abrir ${esc(l.titulo)}">${capa(l)}</button><div class="sobre-livro"><span class="sobre">Lendo agora</span><strong>${esc(l.titulo)}</strong><span>${esc(l.autor)}</span><small>Início em ${dataComAno(l.inicio)}${l.formato ? ` · ${esc(l.formato)}` : ''}</small>${l.paginas ? `<small>Página ${l.pagina || 0} de ${l.paginas}</small>${barraLeitura(l)}` : ''}<div class="linha">${terminei(l)}<button class="ligacao" type="button" data-acao="livro" data-id="${esc(l.id)}">Atualizar página</button></div></div></div>
      ${atual.length > 1 ? `<ul class="outros">${atual.slice(1).map((x) => `<li><button class="ligacao" type="button" data-acao="livro" data-id="${esc(x.id)}">${esc(x.titulo)}<small>desde ${dataComAno(x.inicio)}${x.paginas ? ` · página ${x.pagina || 0} de ${x.paginas}` : ''}</small></button>${terminei(x)}</li>`).join('')}</ul>` : ''}</div>`
      : `<div class="atual sem cartao"><strong>Nenhuma leitura em andamento</strong><button class="botao" type="button" data-acao="novo">Começar um livro</button></div>`;
  }],
  plano: ['Livros da meta', () => {
    const ano = anoPlano(), proximo = new Date().getFullYear() + 1, lista = [...new Set([proximo, ano, ...estado.livros.filter((l) => l.quando).map((l) => Number(l.quando)), ...anos()])].sort((a, b) => b - a), ls = planejados(ano), n = ls.filter((l) => l.termino).length, meta = metaTotal(ano);
    // O que já foi lido continua no quadro, marcado e no fim da fila.
    const item = (l) => (l.termino ? `<div class="na-fila feito">${cartaoLivro(l)}<span class="etiqueta">✓ Lido</span></div>` : itemLivro(l));
    return `<div class="cartao"><div class="titulo-bloco"><div><h2>Livros da meta de ${ano}</h2>${ls.length ? `<p class="suave">${meta ? `${ls.length} de ${livros(meta)} já ${ls.length === 1 ? 'escolhido' : 'escolhidos'}` : `${livros(ls.length)} ${ls.length === 1 ? 'escolhido' : 'escolhidos'}`} · ${plural(n, 'lido', 'lidos')}</p>` : ''}</div><select class="ano" data-plano aria-label="Ano da meta">${lista.map((a) => `<option ${a === ano ? 'selected' : ''}>${a}</option>`).join('')}</select></div>
      ${ls.length ? `<div class="fileira quadro">${(ui.planoTodo ? ls : ls.slice(0, 16)).map(item).join('')}</div>${ls.length > 16 ? `<button class="ligacao" type="button" data-acao="planoTodo">${ui.planoTodo ? 'Mostrar menos' : `Ver todos os ${ls.length}`}</button>` : ''}` : vazio(`Monte a lista de livros da meta de ${ano}.`)}<button class="botao claro depois" type="button" data-acao="escolherPlano" data-id="${ano}">Escolher livros</button></div>`;
  }],
  quero: ['Quero ler', () => {
    const ls = quero();
    return `<div class="cartao"><div class="titulo-bloco"><h2>Quero ler</h2>${ls.length ? `<button class="ligacao" type="button" data-acao="verQuero">${ls.length === 1 ? 'Ver na estante' : `Ver os ${ls.length}`}</button>` : ''}</div>${ls.length ? fileira(ls.slice(0, 8)) : `${vazio('Guarde aqui os livros que você ainda vai ler.')}<button class="botao claro depois" type="button" data-acao="novo" data-id="quero">Adicionar livro</button>`}</div>`;
  }],
  meta: ['Meta do ano', () => {
    const n = lidos().length, meta = metaTotal(ui.ano), falta = meta - n, ritmo = falta > 0 ? ritmoHoje(ui.ano) : 0;
    if (!meta) return `<div class="cartao metas"><h2>Leituras de ${ui.ano}</h2><p class="numero"><strong>${n}</strong> ${n === 1 ? 'livro' : 'livros'}</p>${semMeta(ui.ano) ? '<p class="suave">Ano sem meta</p>' : '<button class="botao claro" type="button" data-acao="irMetas">Definir meta do ano</button>'}</div>`;
    return `<div class="cartao metas"><h2>Meta de ${ui.ano}</h2><p class="numero"><strong>${n}</strong> de ${livros(meta)}</p>
      <div class="progresso" role="progressbar" aria-label="Progresso da meta" aria-valuemin="0" aria-valuemax="${meta}" aria-valuenow="${Math.min(n, meta)}"><b style="width:${Math.min(100, (n / meta) * 100)}%"></b>${ritmo ? `<i style="left:${(ritmo / meta) * 100}%"></i>` : ''}</div><p class="suave">${falta > 0 ? `${falta === 1 ? 'Falta' : 'Faltam'} ${falta}.${ritmo ? ` O traço mostra onde a meta pedia estar hoje: ${ritmo}.` : ''}` : 'Meta alcançada!'}</p>${meta > metaDe(ui.ano) ? `<p class="suave">Sua meta era de ${metaDe(ui.ano)} e cresceu com os livros que você escolheu.</p>` : ''}</div>`;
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
  favoritos: ['Favoritos', () => `<div class="cartao"><h2>Favoritos do ano</h2>${fileira(favoritosDe(lidos()), 'Marque um livro como favorito, ou dê 5 estrelas, para ele aparecer aqui.')}</div>`],
};
export const modelos = () => `<div class="modelos">${Object.entries(MODELOS).map(([k, [nome, desc, bl]]) => `<button type="button" data-acao="modelo" data-id="${k}" aria-pressed="${JSON.stringify(bl) === JSON.stringify(estado.config.home)}"><span class="miniatura" aria-hidden="true">${bl.map(([, w]) => `<i class="${w}"></i>`).join('')}</span><strong>${nome}</strong><small>${desc}</small></button>`).join('')}</div>`;
