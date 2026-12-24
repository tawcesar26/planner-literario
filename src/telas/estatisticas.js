// Estatísticas de um ano ou de todos.
import { concluidos, contar, favoritosDe, lidos, metaDe, porAno, porMes } from '../calculos.js';
import { ui } from '../dados/estado.js';
import { desenhar, rota } from '../navegacao.js';
import { barras, cabeca, fileira, indicador, notaTexto, seletorAno } from '../pecas.js';
import { dias, livros, MESES, plural } from '../util.js';

const larguraGrafico = () => (innerWidth <= 640 ? 340 : innerWidth <= 960 ? 700 : 960);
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

export function estatisticas() {
  const t = ui.todos, ls = t ? concluidos() : lidos(), pa = porAno(), topo = [...pa].sort((a, b) => b[1] - a[1])[0], ord = [...ls].sort((a, b) => dias(a) - dias(b)), v = porMes(), melhor = v.indexOf(Math.max(...v));
  const favoritos = favoritosDe(ls), comTotal = ls.filter((l) => l.paginas), paginas = comTotal.reduce((s, l) => s + l.paginas, 0);
  const rapido = ord[0], longo = ord[ord.length - 1];
  return `
  ${cabeca('Estatísticas', `${livros(ls.length)} ${ls.length === 1 ? 'concluído' : 'concluídos'}${t ? ' em todos os anos' : ` em ${ui.ano}`}`, seletorAno(true))}
  <section class="cartao resumo" aria-label="Ritmo de leitura">
    ${paginas ? indicador('Páginas lidas', paginas.toLocaleString('pt-BR'), comTotal.length < ls.length ? `em ${comTotal.length} de ${livros(ls.length)}` : '') : ''}
    ${indicador('Tempo médio por livro', ls.length ? plural(Math.round(ls.reduce((s, l) => s + dias(l), 0) / ls.length), 'dia', 'dias') : '–')}
    ${indicador('Leitura mais rápida', rapido ? plural(dias(rapido), 'dia', 'dias') : '–', rapido?.titulo)}
    ${indicador('Leitura mais longa', longo ? plural(dias(longo), 'dia', 'dias') : '–', longo?.titulo)}
    ${t ? indicador('Ano com mais livros', topo ? topo[0] : '–', topo ? livros(topo[1]) : '') : indicador('Mês com mais livros', ls.length ? MESES[melhor] : '–', ls.length ? livros(v[melhor]) : '')}
  </section>
  <section class="cartao"><h2>${t ? 'Livros por ano' : `Ritmo de ${ui.ano}`}</h2>${t ? barras(pa) : ritmo()}</section>
  <section class="dois">
    <div class="cartao"><h2>Notas</h2>${barras([5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1, 0.5].map((n) => [`${notaTexto(n)} ${n > 1 ? 'estrelas' : 'estrela'}`, ls.filter((l) => l.nota === n).length]).filter(([, n]) => n))}</div>
    <div class="cartao"><h2>Gêneros</h2>${barras(contar(ls, 'genero').slice(0, 8), 'Preencha o gênero dos livros para ver este gráfico.')}</div>
    <div class="cartao"><h2>Formatos</h2>${barras(contar(ls, 'formato'))}</div>
    <div class="cartao"><h2>Autores mais lidos</h2>${barras(contar(ls, 'autor').slice(0, 5))}</div>
  </section>
  <section class="cartao"><h2>Favoritos e 5 estrelas</h2>${fileira(favoritos, 'Marque um livro como favorito, ou dê 5 estrelas, para ele aparecer aqui.')}</section>`;
}
let larguraAntes = larguraGrafico();
addEventListener('resize', () => { if (larguraAntes !== (larguraAntes = larguraGrafico()) && rota() === 'estatisticas') desenhar(); });
