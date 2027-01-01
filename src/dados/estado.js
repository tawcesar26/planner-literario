// Ponto de partida de cada conta: os livros e as escolhas chegam do banco depois de entrar.
export const NOME_DO_CACTO = 'Caco';
export const estado = {
  config: {
    nome: 'Planner Literário', mascote: 'img/icone.png', metas: {}, semMeta: [], tema: 'ameixa',
    cores: {}, // cores trocadas à mão, por cima do tema
    generos: ['Romance', 'Fantasia', 'Não ficção', 'Suspense', 'Poesia'],
    formatos: ['Físico', 'E-book', 'Audiolivro'],
    // Uma cor por mês, de janeiro a dezembro; vazio usa a cor do tema.
    coresMeses: ['#67c1ff', '#ff9999', '#ce3266', '#4cd483', '#d271f5', '#92d050', '#ffc000', '#f188dc', '#ff0000', '#99ccff', '#cccc00', '#339966'],
    mesesProprios: null, // as cores de Personalizadas, guardadas mesmo quando outro conjunto está em uso
    perfil: null, // capa, foto e frase do quadro Perfil
    cacto: NOME_DO_CACTO, // como a pessoa chama o cacto de Conquistas
    fonte: 'classica', cantos: 'redondos', fala: '',
    mascotes: [['Conde Pompom', 'img/icone.png', 'img/abertura.webp'], ['Leitora', 'img/mascote.png', 'img/mascote-inteira.png'], ['Gato', 'img/gato.svg'], ['Coruja', 'img/coruja.svg'], ['Fantasma', 'img/fantasma.svg']],
    // Blocos da página inicial, na ordem em que aparecem: [bloco, largura].
    home: [['mascote', 'inteira'], ['lendo', 'meia'], ['meta', 'meia'], ['plano', 'inteira'], ['quero', 'inteira'], ['citacao', 'inteira']],
  },
  citacoes: [],
  listas: [], // listas de livros criadas pela pessoa: { id, nome, descricao, livros: [ids, na ordem] }
  livros: [],
  tempos: [], // leituras marcadas no cronômetro: { id, livro, dia, minutos, de, ate }
};
// Jeito de ver a estante (capas ou lista, tamanho das capas): fica guardado só neste aparelho.
// O jeito de digitar o progresso (página ou porcentagem) e os detalhes abertos em Novo livro também.
const GUARDADO = 'bookie-estante', visao = { modo: 'grade', tamanho: 'M', porcento: false, detalhes: false };
try { const v = JSON.parse(localStorage.getItem(GUARDADO)); if (['grade', 'tabela'].includes(v?.modo)) visao.modo = v.modo; if (['P', 'M', 'G'].includes(v?.tamanho)) visao.tamanho = v.tamanho; visao.porcento = v?.porcento === true; visao.detalhes = v?.detalhes === true; } catch { /* sem preferência guardada */ }
export const guardarVisao = () => { try { localStorage.setItem(GUARDADO, JSON.stringify({ modo: ui.modo, tamanho: ui.tamanho, porcento: ui.porcento, detalhes: ui.detalhes })); } catch { /* sem espaço ou bloqueado: vale só até fechar */ } };
export const semFiltros = () => ({ genero: '', formato: '', nota: '', favorito: false });
// Escolhas da tela que não são guardadas: ano, mês, busca, livro em edição.
export const ui = { ano: new Date().getFullYear(), todos: false, mes: -1, periodo: false, busca: '', aba: null, filtros: semFiltros(), filtrosAbertos: false, ordem: 'recentes', ...visao, anoPlano: null, volta: null, estante: null, pelaBarra: false, terminando: null, secao: 'inicio', fala: 0, editando: null, capa: '', editarHome: false, ordenando: false, pulo: 0 };
