// Estante: os livros lidos de um ano ou de um mês, os que estão sendo lidos, os que a pessoa quer ler, e a busca.
import { corMes } from '../aparencia.js';
import { anos, chegada, concluidos, lendo, media, porMes, porPrazo, quero } from '../calculos.js';
import { estado, ui } from '../dados/estado.js';
import { botaoComecar, capa, ICONES, itemLivro, notaTexto, parteLida, segmentos } from '../pecas.js';
import { $, anoDe, dataComAno, dataCurta, esc, livros, mesDe, MESES, semAcento } from '../util.js';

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

// Sem escolha feita, abre nos lidos; quem ainda não terminou nenhum livro começa pelo que está lendo ou quer ler.
const aba = () => ui.aba || (concluidos().length || !estado.livros.length ? 'lidos' : lendo().length ? 'lendo' : 'quero');
const filtrando = () => Object.values(ui.filtros).filter(Boolean).length;
const passa = (l) => { const f = ui.filtros; return (!f.genero || l.genero === f.genero) && (!f.formato || l.formato === f.formato) && (!f.nota || l.nota >= Number(f.nota)) && (!f.favorito || l.favorito); };

// Devolve título, resumo e livros da estante; a busca olha todos os anos e as três abas.
function conteudoEstante() {
  const { ano, mes } = ui, termo = semAcento(ui.busca.trim()), lidos = aba() === 'lidos', ref = (l) => l.termino || l.inicio;
  const base = termo ? estado.livros.filter((l) => semAcento(`${l.titulo} ${l.autor} ${l.genero}`).includes(termo))
    : lidos ? concluidos().filter((l) => anoDe(l.termino) === ano && (mes < 0 || mesDe(l.termino) === mes)) : aba() === 'lendo' ? lendo() : quero();
  const sentido = ui.ordem === 'antigos' ? 1 : -1, lista = base.filter(passa).sort((a, b) => !a.inicio - !b.inicio || sentido * (ref(a).localeCompare(ref(b)) || a.inicio.localeCompare(b.inicio)) || (a.inicio ? 0 : porPrazo(a, b)) || sentido * chegada(a, b)); // sem data, por último
  // Faixas: os meses nos lidos, os anos na busca e, em Quero ler, o ano escolhido (se algum livro tem). Um Map guarda a ordem em que aparecem.
  const comPrazo = !termo && aba() === 'quero' && lista.some((l) => l.quando), grupos = new Map();
  lista.forEach((l) => { const k = termo ? anoDe(ref(l)) || 'Quero ler' : lidos ? mesDe(l.termino) : comPrazo ? (l.quando ? `Para ${esc(l.quando)}` : 'Sem previsão') : ''; grupos.set(k, [...(grupos.get(k) || []), l]); });
  const faixa = (k, n) => (k === '' ? '' : `<h2 class="marca-mes ${lidos && !termo ? 'colorida' : ''}" ${lidos && !termo ? `style="${corMes(k)}"` : ''}>${lidos && !termo ? MESES[k] : k}<small>${livros(n)}</small></h2>`);
  const linha = (l) => `<tr><td><button class="ligacao" type="button" data-acao="livro" data-id="${esc(l.id)}">${capa(l)}<span>${esc(l.titulo)}${l.favorito ? ' <span role="img" aria-label="Favorito">♥</span>' : ''}</span></button></td><td>${esc(l.autor)}</td><td>${esc(l.genero) || '–'}</td><td>${esc(l.formato) || '–'}</td>${l.inicio ? `<td>${l.termino ? dataCurta(l.termino) : `desde ${dataComAno(l.inicio)}${l.pagina && l.paginas ? ` · ${parteLida(l)}%` : ''}`}</td><td>${l.nota ? `<span role="img" aria-label="Nota ${notaTexto(l.nota)} de 5">★ ${notaTexto(l.nota)}</span>` : '–'}</td>` : `<td>${termo && l.quando ? `<span class="suave">para ${esc(l.quando)}</span>` : ''}${botaoComecar(l)}</td>`}</tr>`;
  // Em Quero ler não há data nem nota: a última coluna é o botão, e o ano já está na faixa.
  const tabela = (ls) => `<div class="cartao rolar"><table class="lista-livros ${ls[0].inicio ? '' : 'na-lista'}"><thead><tr><th>Livro</th><th>Autor</th><th>Gênero</th><th>Formato</th>${ls[0].inicio ? '<th>Data</th><th>Nota</th>' : '<th><span class="oculto">Começar</span></th>'}</tr></thead><tbody>${ls.map(linha).join('')}</tbody></table></div>`;
  const corpo = () => `<div class="grupos ${ui.modo === 'grade' ? `lado-a-lado tamanho-${ui.tamanho}` : ''}">${[...grupos].map(([k, ls]) => `<section class="grupo" style="--livros:${ls.length}">${faixa(k, ls.length)}${ui.modo === 'grade' ? `<div class="grade">${ls.map(itemLivro).join('')}</div>` : tabela(ls)}</section>`).join('')}</div>`;
  const nada = () => {
    const [texto, acao, botao, classe] = termo ? [`Nada encontrado para “${esc(ui.busca.trim())}”`, 'limparBusca', 'Limpar busca', 'claro']
      : base.length ? ['Nenhum livro com esses filtros', 'limparFiltros', 'Limpar filtros', 'claro']
        : [lidos ? `Nenhum livro lido em ${mes < 0 ? ano : `${MESES[mes].toLowerCase()} de ${ano}`}` : aba() === 'lendo' ? 'Nenhuma leitura em andamento' : 'Sua lista está vazia', 'novo', 'Adicionar livro', ''];
    return `<div class="nada"><img src="${esc(estado.config.mascote)}" alt=""><h2>${texto}</h2><button class="botao ${classe}" type="button" data-acao="${acao}">${botao}</button></div>`;
  };
  const resumo = `<span>${livros(lista.length)}</span>${termo ? ' <span>em todos os anos</span>' : lista.some((l) => l.nota) ? `<i> · </i><span>nota média ${media(lista)}</span>` : ''}`;
  return { titulo: `${termo ? '<h1>Busca</h1>' : lidos ? periodo() : aba() === 'lendo' ? '<h1>Lendo agora</h1>' : '<h1>Quero ler</h1>'}<p class="suave">${resumo}</p>`, corpo: lista.length ? corpo() : nada() };
}
function filtros() {
  const f = ui.filtros, escolha = (campo, rotulo, itens, atual) => `<select data-filtro="${campo}" aria-label="${rotulo}">${itens.map(([v, t]) => `<option value="${esc(v)}" ${v === atual ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  // Um gênero fora das listas continua disponível enquanto algum livro o usa.
  const usados = (campo, lista) => [...new Set([...lista, ...estado.livros.map((l) => l[campo]).filter(Boolean)])].map((x) => [x, x]);
  return `<div class="filtros ${ui.filtrosAbertos ? 'abertos' : ''}" id="filtros">
    ${escolha('genero', 'Gênero', [['', 'Gênero'], ...usados('genero', estado.config.generos)], f.genero)}${escolha('formato', 'Formato', [['', 'Formato'], ...usados('formato', estado.config.formatos)], f.formato)}
    ${aba() === 'quero' ? '' : escolha('nota', 'Nota', [['', 'Nota'], ['5', '5 estrelas'], ['4', '4 ou mais'], ['3', '3 ou mais']], f.nota)}${escolha('ordem', 'Ordem', [['recentes', 'Mais recentes'], ['antigos', 'Mais antigos']], ui.ordem)}
    <button class="filtro" type="button" data-acao="favoritos" aria-pressed="${f.favorito}"><span aria-hidden="true">♥</span> Favoritos</button>
    ${ui.modo === 'grade' ? segmentos('tamanho', 'Tamanho das capas', [['P', ICONES.pequena, 'Capas pequenas'], ['M', ICONES.media, 'Capas médias'], ['G', ICONES.grande, 'Capas grandes']], ui.tamanho) : ''}
    ${segmentos('modo', 'Visualização', [['grade', ICONES.grade, 'Capas'], ['tabela', ICONES.tabela, 'Lista']], ui.modo)}</div>`;
}
export function estante() {
  const { titulo, corpo } = conteudoEstante(), n = lendo().length, q = quero().length, ativos = filtrando();
  return `<header class="cabeca da-estante ${ui.busca.trim() ? 'buscando' : ''}"><div id="estante-titulo" aria-live="polite">${titulo}</div>
    ${segmentos('aba', 'Situação', [['lidos', 'Lidos'], ['lendo', `Lendo${n ? ` ${n}` : ''}`], ['quero', `Quero ler${q ? ` ${q}` : ''}`]], aba())}</header>
  <div class="barra-estante"><label class="busca">${ICONES.lupa}<input type="search" id="busca" aria-label="Buscar por título, autor ou gênero" placeholder="Buscar livro" value="${esc(ui.busca)}" autocomplete="off"></label>
    <button class="filtro abre-filtros" type="button" data-acao="filtros" aria-expanded="${ui.filtrosAbertos}" aria-controls="filtros">Filtros${ativos ? ` ${ativos}` : ''}</button>${filtros()}</div>
  <div id="estante-livros">${corpo}</div>`;
}
// Atualiza só os resultados, para o campo de busca não perder o cursor.
export function buscar(texto) {
  ui.busca = texto;
  const { titulo, corpo } = conteudoEstante();
  $('#estante-titulo').innerHTML = titulo; $('#estante-livros').innerHTML = corpo;
  $('.cabeca').classList.toggle('buscando', !!texto.trim());
}
