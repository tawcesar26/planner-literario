// Estante: os livros de um mês ou de um ano, e a busca.
import { corMes } from '../aparencia.js';
import { anos, media, porMes } from '../calculos.js';
import { estado, ui } from '../dados/estado.js';
import { cartaoLivro, estrelas, ICONES, segmentos } from '../pecas.js';
import { $, anoDe, dataCurta, esc, livros, mesDe, MESES, semAcento } from '../util.js';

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
  // Uma faixa com o mês (ou o ano, na busca) cobre os livros do grupo. Grupos pequenos dividem a mesma linha.
  const grade = () => `<div class="grade">${cheios.map(([nome, ls, m]) => `<section class="grupo" style="--n:${ls.length}${m === undefined ? '' : `;${corMes(m)}`}">${rotular ? `<h2 class="marca-mes ${m === undefined ? '' : 'colorida'}">${nome}<small>${ls.length}</small></h2>` : ''}${ls.map(cartaoLivro).join('')}</section>`).join('')}</div>`;
  const tabela = () => `<div class="cartao rolar"><table>
    <thead><tr><th>Livro</th><th>Autor</th><th>Início</th><th>Término</th><th>Gênero</th><th>Formato</th><th>Nota</th></tr></thead>
    ${cheios.map(([nome, ls, m]) => `<tbody>${rotular ? `<tr class="mes-tabela ${m === undefined ? '' : 'colorida'}" ${m === undefined ? '' : `style="${corMes(m)}"`}><th colspan="7" scope="rowgroup">${nome}</th></tr>` : ''}${ls.map(linha).join('')}</tbody>`).join('')}</table></div>`;
  const nada = () => `<div class="nada"><img src="${esc(estado.config.mascote)}" alt=""><h2>${termo ? `Nada encontrado para “${esc(ui.busca.trim())}”` : `Nenhum livro em ${inteiro ? ano : `${MESES[mes].toLowerCase()} de ${ano}`}`}</h2>${termo ? '<button class="botao claro" type="button" data-acao="limparBusca">Limpar busca</button>' : '<button class="botao" type="button" data-acao="novo">Adicionar livro</button>'}</div>`;
  return {
    titulo: `${termo ? '<h1>Busca</h1>' : periodo()}<p class="suave">${resumo}</p>`,
    corpo: !lista.length ? nada() : ui.modo === 'grade' ? grade() : tabela(),
  };
}
export function estante() {
  const { titulo, corpo } = conteudoEstante();
  return `<header class="cabeca ${ui.busca.trim() ? 'buscando' : ''}"><div id="estante-titulo" aria-live="polite">${titulo}</div><div class="controles">
    <label class="busca">${ICONES.lupa}<input type="search" id="busca" aria-label="Buscar por título ou autor" placeholder="Buscar livro ou autor" value="${esc(ui.busca)}" autocomplete="off"></label>
    <div class="escopo">${segmentos('escopo', 'Período', [['mes', 'Mês'], ['ano', 'Ano todo']], ui.mes < 0 ? 'ano' : 'mes')}</div>
    ${segmentos('modo', 'Visualização', [['grade', ICONES.grade, 'Grade'], ['tabela', ICONES.tabela, 'Tabela']], ui.modo)}</div></header>
  <div id="estante-livros">${corpo}</div>`;
}
// Atualiza só os resultados, para o campo de busca não perder o cursor.
export function buscar(texto) {
  ui.busca = texto;
  const { titulo, corpo } = conteudoEstante();
  $('#estante-titulo').innerHTML = titulo; $('#estante-livros').innerHTML = corpo;
  $('.cabeca').classList.toggle('buscando', !!texto.trim());
}
