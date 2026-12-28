// Blocos da página inicial e os modelos prontos.
import { pompom } from './pompom.js';
import { corMes } from './aparencia.js';
import { anoPlano, anos, concluidos, contar, favoritosDe, leituras, lendo, lidos, media, metaDe, planejados, porAno, porMes, porPrazo, quero, ritmoHoje, semMeta } from './calculos.js';
import { estado, ui } from './dados/estado.js';
import { Banco } from './dados/banco.js';
import { ehPompom, falaAtual, temOutras } from './falas.js';
import { quadroPerfil } from './perfil.js';
import { quadroPlanta } from './planta.js';
import { barraLeitura, barras, capa, cartaoLivro, colunas, fileira, indicador, parteLida, vazio } from './pecas.js';
import { anoDe, dataComAno, esc, hora, livros, mesDe, MESES, plural } from './util.js';

export const MODELOS = {
  companhia: ['Companhia', 'Mascote, leitura atual e meta', [['mascote', 'inteira'], ['lendo', 'meia'], ['meta', 'meia'], ['plano', 'inteira'], ['quero', 'inteira'], ['citacao', 'inteira']]],
  completo: ['Completo', 'Um pouco de tudo', [['pessoa', 'inteira'], ['mascote', 'meia'], ['citacao', 'meia'], ['lendo', 'meia'], ['meta', 'meia'], ['indicadores', 'inteira'], ['meses', 'meia'], ['generos', 'meia']]],
  leitor: ['Leitor', 'Relógio, leitura atual e capas', [['pessoa', 'inteira'], ['relogio', 'inteira'], ['lendo', 'meia'], ['citacao', 'meia'], ['recentes', 'inteira']]],
  aconchego: ['Aconchego', 'Mascote, citação e favoritos', [['pessoa', 'inteira'], ['mascote', 'inteira'], ['citacao', 'inteira'], ['lendo', 'meia'], ['calendario', 'meia'], ['favoritos', 'inteira']]],
  numeros: ['Números', 'Meta, gráficos e calendário', [['pessoa', 'inteira'], ['meta', 'inteira'], ['indicadores', 'inteira'], ['meses', 'meia'], ['calendario', 'meia'], ['generos', 'inteira']]],
};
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
  perfil: ['Perfil', quadroPerfil],
  pessoa: ['Seu nome', () => `<div class="cartao pessoa"><img src="${esc(estado.config.mascote)}" alt=""><div><h2>Olá, ${esc(Banco.conta().nome)}!</h2><p class="suave">${esc(estado.config.nome)}</p></div></div>`],
  relogio: ['Relógio', () => {
    const h = new Date().getHours();
    return `<div class="cartao relogio"><strong id="hora">${hora()}</strong><div><h2>${h < 5 || h >= 18 ? 'Boa noite' : h < 12 ? 'Bom dia' : 'Boa tarde'}</h2><p class="suave">${new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</p></div></div>`;
  }],
  mascote: ['Mascote', () => {
    const [, src, inteiro] = estado.config.mascotes.find((m) => m[1] === estado.config.mascote), conversa = temOutras();
    const img = ehPompom() ? pompom(conversa ? 'aria-hidden="true"' : 'role="img" aria-label="Conde Pompom"') : `<img ${inteiro ? 'class="inteiro"' : ''} src="${esc(inteiro || src)}" alt="Mascote">`;
    return `<div class="cartao companhia">${conversa ? `<button type="button" data-acao="conversar" aria-label="Ouvir outra fala do mascote">${img}</button>` : img}<p role="status">${esc(falaAtual())}</p></div>`;
  }],
  citacao: ['Citação', () => {
    const c = estado.citacoes, q = c[(diaDeHoje() + ui.pulo) % c.length];
    return q ? `<figure class="cartao citacao"><blockquote>${esc(q.texto)}</blockquote><figcaption>${esc(q.fonte)}</figcaption>${c.length > 1 ? '<button class="ligacao" type="button" data-acao="outra">Outra citação</button>' : ''}</figure>`
      : `<div class="faixa">${vazio('Adicione suas citações em Personalizar.')}</div>`;
  }],
  lendo: ['Lendo agora', () => {
    const atual = lendo(), l = atual[0];
    const terminei = (x) => `<button class="botao claro" type="button" data-acao="terminei" data-id="${esc(x.id)}" aria-label="Terminei ${esc(x.titulo)}">Terminei</button>`;
    const atualizar = (x) => `<button class="ligacao" type="button" data-acao="atualizar" data-id="${esc(x.id)}" aria-label="Atualizar a página de ${esc(x.titulo)}">Atualizar</button>`;
    return l ? `<div class="cartao lendo"><div class="atual"><button class="abrir" type="button" data-acao="livro" data-id="${esc(l.id)}" aria-label="Abrir ${esc(l.titulo)}">${capa(l)}</button><div class="sobre-livro"><span class="sobre">Lendo agora</span><strong>${esc(l.titulo)}</strong><span>${esc(l.autor)}</span><small>Início em ${dataComAno(l.inicio)}${l.formato ? ` · ${esc(l.formato)}` : ''}</small>${l.paginas ? `<small>Página ${l.pagina || 0} de ${l.paginas}</small>${barraLeitura(l)}` : ''}<div class="linha">${terminei(l)}${atualizar(l)}</div></div></div>
      ${atual.length > 1 ? `<ul class="outros">${atual.slice(1).map((x) => `<li><button class="ligacao" type="button" data-acao="livro" data-id="${esc(x.id)}">${esc(x.titulo)}<small>desde ${dataComAno(x.inicio)}${x.paginas ? ` · página ${x.pagina || 0} de ${x.paginas} (${parteLida(x)}%)` : ''}</small></button><span class="linha">${atualizar(x)}${terminei(x)}</span></li>`).join('')}</ul><button class="ligacao mais-lendo" type="button" data-acao="verLendo">Mais ${plural(atual.length - 1, 'leitura', 'leituras')}</button>` : ''}</div>`
      : `<div class="atual sem cartao"><strong>Nenhuma leitura em andamento</strong><button class="botao" type="button" data-acao="novo">Começar um livro</button></div>`;
  }],
  plano: ['Livros da meta', () => {
    const ano = anoPlano(), proximo = new Date().getFullYear() + 1, lista = [...new Set([proximo, ano, ...estado.livros.filter((l) => l.quando).map((l) => Number(l.quando)), ...anos()])].sort((a, b) => b - a), ls = planejados(ano), n = ls.filter((l) => l.termino).length, meta = metaDe(ano);
    // O que já foi lido continua no quadro, marcado e no fim da fila.
    const item = (l) => (l.termino ? `<div class="na-fila feito">${cartaoLivro(l)}<span class="etiqueta">✓ Lido</span></div>` : cartaoLivro(l));
    return `<div class="cartao"><div class="titulo-bloco"><div><h2>Livros da meta<span class="oculto"> de ${ano}</span></h2>${ls.length ? `<p class="suave">${meta ? `${ls.length} de ${meta} ${meta === 1 ? 'escolhido' : 'escolhidos'}` : `${livros(ls.length)} ${ls.length === 1 ? 'escolhido' : 'escolhidos'}`} · ${plural(n, 'lido', 'lidos')}</p>` : ''}</div><select class="ano" data-plano aria-label="Ano da meta">${lista.map((a) => `<option ${a === ano ? 'selected' : ''}>${a}</option>`).join('')}</select></div>
      ${ls.length ? `<div class="fileira">${ls.map(item).join('')}</div>` : vazio(`Monte a lista de livros da meta de ${ano}.`)}<button class="botao claro depois" type="button" data-acao="escolherPlano" data-id="${ano}">Escolher livros</button></div>`;
  }],
  quero: ['Quero ler', () => {
    // Quem já aparece em Livros da meta não se repete aqui.
    const todos = quero(), naMeta = estado.config.home.some(([b]) => b === 'plano') ? planejados(anoPlano()).map((l) => l.id) : [], ls = todos.filter((l) => !naMeta.includes(l.id));
    return `<div class="cartao"><div class="titulo-bloco"><h2>Quero ler</h2>${todos.length ? `<button class="ligacao" type="button" data-acao="verQuero">${todos.length === 1 ? 'Ver na estante' : `Ver os ${todos.length}`}</button>` : ''}</div>${ls.length ? fileira(ls.slice(0, 8)) : todos.length ? vazio('Todos já estão em Livros da meta.') : `${vazio('Guarde aqui os livros que você ainda vai ler.')}<button class="botao claro depois" type="button" data-acao="novo" data-id="quero">Adicionar livro</button>`}</div>`;
  }],
  meta: ['Meta do ano', () => {
    const n = lidos().length, meta = metaDe(ui.ano), falta = meta - n, ritmo = falta > 0 ? ritmoHoje(ui.ano) : 0;
    if (!meta) return `<div class="cartao metas"><h2>Leituras de ${ui.ano}</h2><p class="numero"><strong>${n}</strong> ${n === 1 ? 'livro' : 'livros'}</p>${semMeta(ui.ano) ? '<p class="suave">Ano sem meta</p>' : '<button class="botao claro" type="button" data-acao="irMetas">Definir meta do ano</button>'}</div>`;
    return `<div class="cartao metas"><h2>Meta de ${ui.ano}</h2><p class="numero"><strong>${n}</strong> de ${livros(meta)}</p>
      <div class="progresso" role="progressbar" aria-label="Progresso da meta" aria-valuemin="0" aria-valuemax="${meta}" aria-valuenow="${Math.min(n, meta)}"><b style="width:${Math.min(100, (n / meta) * 100)}%"></b>${ritmo ? `<i style="left:${(ritmo / meta) * 100}%"></i>` : ''}</div><p class="suave">${falta > 0 ? `${falta === 1 ? 'Falta' : 'Faltam'} ${falta}.` : 'Meta alcançada!'}</p><button class="ligacao" type="button" data-acao="irMetas">Mudar meta</button></div>`;
  }],
  planta: ['Planta da meta', quadroPlanta],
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
  favoritos: ['Favoritos', () => `<div class="cartao"><h2>Favoritos e 5 estrelas</h2>${fileira(favoritosDe(lidos()), 'Marque um livro como favorito, ou dê 5 estrelas, para ele aparecer aqui.')}</div>`],
};
/** O Perfil fica sempre em primeiro; os outros mantêm a ordem. */
export const perfilNoTopo = (h) => [...h.filter(([b]) => b === 'perfil'), ...h.filter(([b]) => b !== 'perfil')];
/** Trocar de modelo não tira o Perfil: ele fica no lugar de Seu nome. */
export const blocosDoModelo = (k) => { const p = estado.config.home.filter(([b]) => b === 'perfil'), bl = MODELOS[k][2]; return structuredClone(p.length ? [...p, ...bl.filter(([b]) => b !== 'pessoa')] : bl); };
export const modelos = () => `<div class="modelos">${Object.entries(MODELOS).map(([k, [nome, desc, bl]]) => `<button type="button" data-acao="modelo" data-id="${k}" aria-pressed="${JSON.stringify(blocosDoModelo(k)) === JSON.stringify(estado.config.home)}"><span class="miniatura" aria-hidden="true">${bl.map(([, w]) => `<i class="${w}"></i>`).join('')}</span><strong>${nome}</strong><small>${desc}</small></button>`).join('')}</div>`;
export const desfazer = () => `<button class="botao claro" type="button" data-acao="desfazerAjuste" ${Banco.podeDesfazer() ? '' : 'disabled'}>Desfazer</button>`;
