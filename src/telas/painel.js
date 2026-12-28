// Início: a página montada com os blocos escolhidos.
import { BLOCOS, desfazer, modelos } from '../blocos.js';
import { estado, ui } from '../dados/estado.js';
import { Banco } from '../dados/banco.js';
import { cabeca, ICONES, vazio } from '../pecas.js';
import { esc } from '../util.js';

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
  ui.ano = new Date().getFullYear(); // o Início é sempre do ano atual; os outros ficam em Estatísticas e na Estante
  if (!estado.livros.length && !ui.editarHome) return primeirosPassos();
  const { home } = estado.config, ed = ui.editarHome, fora = Object.keys(BLOCOS).filter((k) => k !== 'metaSimples' && !home.some(([b]) => b === k || (k === 'meta' && b === 'metaSimples')));
  // O Perfil fica sempre no topo: não tem setas nem dá para arrastar.
  const setas = (id, i) => `<button type="button" data-acao="subir" data-id="${id}" aria-label="Mover ${BLOCOS[id][0]} para antes" ${i && home[i - 1][0] !== 'perfil' ? '' : 'disabled'}>↑</button>
    <button type="button" data-acao="descer" data-id="${id}" aria-label="Mover ${BLOCOS[id][0]} para depois" ${i < home.length - 1 ? '' : 'disabled'}>↓</button>`;
  const barra = (id, w, i) => `<div class="ferramentas">${id === 'perfil' ? `<span class="alca fixa"><strong>${BLOCOS[id][0]}</strong><small>Sempre no topo</small></span>` : `<span class="alca" title="Arraste para mudar de lugar">${ICONES.alca}<strong>${BLOCOS[id][0]}</strong></span>
    ${setas(id, i)}`}
    <button type="button" class="largura" data-acao="largura" data-id="${id}" aria-label="Largura de ${BLOCOS[id][0]}: ${w}">${w === 'meia' ? 'Meia' : 'Inteira'}</button>
    <button type="button" data-acao="ocultar" data-id="${id}" aria-label="Ocultar ${BLOCOS[id][0]}">×</button>
    ${id.startsWith('meta') ? `<button type="button" class="largura versao" data-acao="planta" data-id="${id}">${id === 'meta' ? 'Usar sem planta' : 'Usar com planta'}</button>` : ''}</div>`;
  const editar = '<button class="botao claro" type="button" data-acao="editarHome">Editar página</button>';
  const blocos = home.map(([id, w], i) => `<section class="bloco ${w}" data-bloco="${id}" aria-label="${BLOCOS[id][0]}">${ed ? barra(id, w, i) : ''}<div class="conteudo" ${ed ? 'inert' : ''}>${BLOCOS[id][1]()}</div></section>`).join('');
  // Editando, a barra fica presa no alto, e os modelos vão para o fim: quem edita quer mexer nos próprios blocos.
  if (ed) return `<div class="edicao"><header class="barra-editar"><div><h1>Editar página</h1><p class="suave">Salva sozinho</p></div>${desfazer()}<button class="botao" type="button" data-acao="editarHome">Concluir</button></header>
  <div class="blocos editando">${blocos || vazio('Sua página está vazia. Escolha os blocos aqui embaixo.')}</div>
  <section class="cartao"><h2>Adicionar blocos</h2>${fora.length ? `<div class="linha">${fora.map((k) => `<button class="botao claro" type="button" data-acao="mostrar" data-id="${k}">+ ${BLOCOS[k][0]}</button>`).join('')}</div>` : vazio('Todos os blocos já estão na página.')}</section>
  <section class="cartao"><h2>Trocar por um modelo</h2>${modelos()}</section></div>`;
  // Perfil e Seu nome já são o topo da página: com um deles, a saudação só existe para o leitor de tela.
  const comNome = home.some(([b]) => ['pessoa', 'perfil'].includes(b));
  const topo = comNome ? '<h1 class="oculto">Início</h1>'
    : cabeca(`Olá, ${esc(Banco.conta().nome)}!`, hoje(), editar);
  return `${topo}
  <div class="blocos">${blocos || vazio('Sua página está vazia. Toque em Editar página para escolher os blocos.')}</div>
  <div class="editar-fim${comNome ? ' sempre' : ''}">${editar}</div>`;
}
