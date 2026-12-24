// Início: a página montada com os blocos escolhidos.
import { BLOCOS, desfazer, modelos } from '../blocos.js';
import { anos, concluidos } from '../calculos.js';
import { estado, ui } from '../dados/estado.js';
import { Banco } from '../dados/banco.js';
import { cabeca, ICONES, seletorAno, vazio } from '../pecas.js';
import { esc, livros } from '../util.js';

// Enquanto não há livros, a página inicial teria só blocos vazios: no lugar deles, por onde começar.
function primeirosPassos() {
  const passo = (n, feito, titulo, texto, acao, botao, classe = 'claro') => `<li><i class="avatar" aria-hidden="true">${feito ? '✓' : n}</i><div><h2>${titulo}${feito ? '<span class="oculto"> (feito)</span>' : ''}</h2><p class="suave">${texto}</p></div><button class="botao ${classe}" type="button" data-acao="${acao}">${botao}</button></li>`;
  return `${cabeca(`Olá, ${esc(Banco.conta().nome)}!`, 'Três passos para montar o seu planner')}
  <section class="cartao passos"><img src="img/abertura.webp" alt="" width="622" height="500"><ol>
    ${passo(1, Banco.salvou('metas'), 'Defina a meta do ano', 'Quantos livros você quer ler?', 'irMetas', 'Definir meta')}
    ${passo(2, Banco.salvou('aparencia'), 'Escolha as cores', 'São 18 temas prontos, e dá para mudar depois.', 'irCores', 'Ver temas')}
    ${passo(3, false, 'Adicione o primeiro livro', 'Busque pelo título: autor e capa vêm junto.', 'novo', 'Novo livro', '')}</ol></section>
  <section class="cartao convite"><div><h2>Já usava o Bookie?</h2><p class="suave">Traga os livros, as capas, as metas e as citações do site antigo.</p></div><a class="botao claro" href="#/importar">Trazer meus livros</a></section>`;
}
const hoje = () => { const t = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }); return t[0].toUpperCase() + t.slice(1); };
export function painel() {
  if (!estado.livros.length && !ui.editarHome) return primeirosPassos();
  const { home } = estado.config, ed = ui.editarHome, fora = Object.keys(BLOCOS).filter((k) => !home.some(([b]) => b === k));
  const barra = (id, w, i) => `<div class="ferramentas"><span class="alca" title="Arraste para mudar de lugar">${ICONES.alca}<strong>${BLOCOS[id][0]}</strong></span>
    <button type="button" data-acao="subir" data-id="${id}" aria-label="Mover ${BLOCOS[id][0]} para antes" ${i ? '' : 'disabled'}>↑</button>
    <button type="button" data-acao="descer" data-id="${id}" aria-label="Mover ${BLOCOS[id][0]} para depois" ${i < home.length - 1 ? '' : 'disabled'}>↓</button>
    <button type="button" class="largura" data-acao="largura" data-id="${id}" aria-label="Largura de ${BLOCOS[id][0]}: ${w}">${w === 'meia' ? 'Meia' : 'Inteira'}</button>
    <button type="button" data-acao="ocultar" data-id="${id}" aria-label="Ocultar ${BLOCOS[id][0]}">×</button></div>`;
  const editar = '<button class="botao claro" type="button" data-acao="editarHome">Editar página</button>';
  const blocos = home.map(([id, w], i) => `<section class="bloco ${w}" data-bloco="${id}" aria-label="${BLOCOS[id][0]}">${ed ? barra(id, w, i) : ''}<div class="conteudo" ${ed ? 'inert' : ''}>${BLOCOS[id][1]()}</div></section>`).join('');
  // Editando, a barra fica presa no alto, e os modelos vão para o fim: quem edita quer mexer nos próprios blocos.
  if (ed) return `<div class="edicao"><header class="barra-editar"><div><h1>Editar página</h1><p class="suave">Salva sozinho</p></div>${desfazer()}<button class="botao" type="button" data-acao="editarHome">Concluir</button></header>
  <div class="blocos editando">${blocos || vazio('Sua página está vazia. Escolha os blocos aqui embaixo.')}</div>
  <section class="cartao"><h2>Adicionar blocos</h2>${fora.length ? `<div class="linha">${fora.map((k) => `<button class="botao claro" type="button" data-acao="mostrar" data-id="${k}">+ ${BLOCOS[k][0]}</button>`).join('')}</div>` : vazio('Todos os blocos já estão na página.')}</section>
  <section class="cartao"><h2>Trocar por um modelo</h2>${modelos()}</section></div>`;
  // O bloco Seu nome já cumprimenta: com ele na página, o título continua sendo Minhas leituras.
  const comNome = home.some(([b]) => b === 'pessoa'), outroAno = ui.ano !== new Date().getFullYear();
  const topo = comNome ? cabeca('Minhas leituras', `${livros(concluidos().length)} desde ${Math.min(...anos())}`, seletorAno() + editar)
    : cabeca(`Olá, ${esc(Banco.conta().nome)}!`, hoje(), (outroAno ? seletorAno() : '') + editar);
  return `${topo}
  <div class="blocos">${blocos || vazio('Sua página está vazia. Toque em Editar página para escolher os blocos.')}</div>
  <div class="editar-fim">${editar}</div>`;
}
