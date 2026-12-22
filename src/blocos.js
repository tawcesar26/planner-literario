// Blocos da página inicial e os modelos prontos.
import { corMes } from './aparencia.js';
import { concluidos, contar, favoritosDe, lendo, lidos, media, metaDe, porAno, porMes, semMeta } from './calculos.js';
import { estado, ui } from './dados/estado.js';
import { Banco } from './dados/banco.js';
import { barras, capa, colunas, fileira, indicador, vazio } from './pecas.js';
import { dataCurta, esc, hora, livros, MESES, plural } from './util.js';

export const MODELOS = {
  completo: ['Completo', 'Um pouco de tudo', [['pessoa', 'inteira'], ['mascote', 'meia'], ['citacao', 'meia'], ['lendo', 'meia'], ['meta', 'meia'], ['indicadores', 'inteira'], ['meses', 'meia'], ['generos', 'meia']]],
  leitor: ['Leitor', 'Relógio, leitura atual e capas', [['pessoa', 'inteira'], ['relogio', 'inteira'], ['lendo', 'meia'], ['citacao', 'meia'], ['recentes', 'inteira']]],
  aconchego: ['Aconchego', 'Mascote, citação e favoritos', [['pessoa', 'inteira'], ['mascote', 'inteira'], ['citacao', 'inteira'], ['lendo', 'meia'], ['calendario', 'meia'], ['favoritos', 'inteira']]],
  numeros: ['Números', 'Meta, gráficos e calendário', [['pessoa', 'inteira'], ['meta', 'inteira'], ['indicadores', 'inteira'], ['meses', 'meia'], ['calendario', 'meia'], ['generos', 'inteira']]],
};
function fala() {
  const l = lendo()[0], falta = metaDe(ui.ano) - lidos().length;
  return estado.config.fala || (l ? `Como está a leitura de ${l.titulo}?` : falta > 0 ? `Que tal começar um livro? ${falta === 1 ? 'Falta' : 'Faltam'} ${falta} para a meta.` : metaDe(ui.ano) ? 'Você alcançou a meta do ano!' : 'Que tal começar um livro?');
}
// Número do dia no fuso da pessoa, para a citação trocar à meia-noite.
const diaDeHoje = () => Math.floor(Date.now() / 864e5 - new Date().getTimezoneOffset() / 1440);
function calendario() {
  const h = new Date(), a = h.getFullYear(), m = h.getMonth(), total = new Date(a, m + 1, 0).getDate();
  const iso = (d) => `${a}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`, hoje = iso(h.getDate());
  const lido = (d) => d <= hoje && estado.livros.some((l) => l.inicio <= d && d <= (l.termino || hoje));
  const lista = Array.from({ length: total }, (_, i) => i + 1), n = lista.filter((d) => lido(iso(d))).length;
  return `<h2>${MESES[m]}</h2><div class="calendario" style="${corMes(m)}" role="img" aria-label="${plural(n, 'dia', 'dias')} com leitura em ${MESES[m].toLowerCase()}">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((x) => `<b>${x}</b>`).join('')}${lista.map((d) => `<span class="${lido(iso(d)) ? 'lido' : ''} ${iso(d) === hoje ? 'hoje' : ''}" ${d === 1 ? `style="grid-column:${new Date(a, m, 1).getDay() + 1}"` : ''}>${d}</span>`).join('')}</div><p class="suave">${plural(n, 'dia', 'dias')} com leitura em andamento</p>`;
}
export const BLOCOS = {
  pessoa: ['Seu nome', () => `<div class="cartao pessoa"><img src="${esc(estado.config.mascote)}" alt=""><div><h2>Olá, ${esc(Banco.conta().nome)}!</h2><p class="suave">${esc(estado.config.nome)}</p></div><button class="botao claro" type="button" data-acao="conta" data-faz="sair">Sair</button></div>`],
  relogio: ['Relógio', () => {
    const h = new Date().getHours();
    return `<div class="cartao relogio"><strong id="hora">${hora()}</strong><div><h2>${h < 5 || h >= 18 ? 'Boa noite' : h < 12 ? 'Bom dia' : 'Boa tarde'}</h2><p class="suave">${new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</p></div></div>`;
  }],
  mascote: ['Mascote', () => {
    const [, src, inteiro] = estado.config.mascotes.find((m) => m[1] === estado.config.mascote);
    return `<div class="cartao companhia"><img ${inteiro ? 'class="inteiro"' : ''} src="${esc(inteiro || src)}" alt="Mascote"><p>${esc(fala())}</p></div>`;
  }],
  citacao: ['Citação', () => {
    const c = estado.citacoes, q = c[(diaDeHoje() + ui.pulo) % c.length];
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
  favoritos: ['Favoritos', () => `<div class="cartao"><h2>Favoritos do ano</h2>${fileira(favoritosDe(lidos()), 'Marque um livro como favorito, ou dê 5 estrelas, para ele aparecer aqui.')}</div>`],
};
export const modelos = () => `<div class="modelos">${Object.entries(MODELOS).map(([k, [nome, desc, bl]]) => `<button type="button" data-acao="modelo" data-id="${k}" aria-pressed="${JSON.stringify(bl) === JSON.stringify(estado.config.home)}"><span class="miniatura" aria-hidden="true">${bl.map(([, w]) => `<i class="${w}"></i>`).join('')}</span><strong>${nome}</strong><small>${desc}</small></button>`).join('')}</div>`;
