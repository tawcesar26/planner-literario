// Endereço do script da planilha. É público e não dá acesso a nada: quem protege os dados é a conta de cada pessoa.
export const ENDERECO = 'https://script.google.com/macros/s/AKfycbyt213FrYoNP7D20xYpOxcNYGbwMAohLr0Kb6CQilzI3CrW6OcAtV__dYmpVKGy7GYKQA/exec';

// Ponto de partida de cada conta: os livros e as escolhas chegam da planilha depois de entrar.
export const estado = {
  config: {
    nome: 'Planner Literário', mascote: 'img/mascote.png', metas: {}, semMeta: [], tema: 'ameixa',
    cores: {}, // cores trocadas à mão, por cima do tema
    generos: ['Romance', 'Fantasia', 'Não ficção', 'Suspense', 'Poesia'],
    formatos: ['Físico', 'E-book', 'Audiolivro'],
    // Uma cor por mês, de janeiro a dezembro; vazio usa a cor do tema.
    coresMeses: ['#67c1ff', '#ff9999', '#ce3266', '#4cd483', '#d271f5', '#92d050', '#ffc000', '#f188dc', '#ff0000', '#99ccff', '#cccc00', '#339966'],
    fonte: 'classica', cantos: 'redondos', fala: '',
    mascotes: [['Leitora', 'img/mascote.png', 'img/mascote-inteira.png'], ['Gato', 'img/gato.svg'], ['Coruja', 'img/coruja.svg'], ['Fantasma', 'img/fantasma.svg']],
    // Blocos da página inicial, na ordem em que aparecem: [bloco, largura].
    home: [['pessoa', 'inteira'], ['mascote', 'meia'], ['citacao', 'meia'], ['lendo', 'meia'], ['meta', 'meia'], ['indicadores', 'inteira'], ['meses', 'meia'], ['generos', 'meia']],
  },
  citacoes: [],
  livros: [],
};
// Escolhas da tela que não são guardadas: ano, mês, busca, livro em edição.
export const ui = { ano: new Date().getFullYear(), todos: false, mes: -1, ultimoMes: new Date().getMonth(), periodo: false, busca: '', terminando: null, secao: 'inicio', modo: 'grade', editando: null, capa: '', editarHome: false, pulo: 0 };
