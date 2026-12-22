// Dados de exemplo, para quem abre o site sem entrar em uma conta.
const estado = {
  config: {
    nome: 'Planner Literário', mascote: 'img/mascote.png', metas: { 2024: 6, 2025: 10, 2026: 30 }, semMeta: [], tema: 'ameixa',
    generos: ['Romance', 'Fantasia', 'Não ficção', 'Suspense', 'Poesia'],
    formatos: ['Físico', 'E-book', 'Audiolivro'],
    // Uma cor por mês, de janeiro a dezembro; vazio usa a cor do tema.
    coresMeses: ['#67c1ff', '#ff9999', '#ce3266', '#4cd483', '#d271f5', '#92d050', '#ffc000', '#f188dc', '#ff0000', '#99ccff', '#cccc00', '#339966'],
    fonte: 'classica', cantos: 'redondos', fala: '',
    mascotes: [['Leitora', 'img/mascote.png', 'img/mascote-inteira.png'], ['Gato', 'img/gato.svg'], ['Coruja', 'img/coruja.svg'], ['Fantasma', 'img/fantasma.svg']],
    // Blocos da página inicial, na ordem em que aparecem: [bloco, largura].
    home: [['mascote', 'meia'], ['citacao', 'meia'], ['lendo', 'meia'], ['meta', 'meia'], ['indicadores', 'inteira'], ['meses', 'meia'], ['generos', 'meia']],
  },
  citacoes: [
    { texto: 'O meu fim evidente era atar as duas pontas da vida, e restaurar na velhice a adolescência.', fonte: 'Machado de Assis, Dom Casmurro' },
    { texto: 'Não tive filhos, não transmiti a nenhuma criatura o legado da nossa miséria.', fonte: 'Machado de Assis, Memórias Póstumas de Brás Cubas' },
  ],
  exemplo: true,
  livros: [
    ['Vidas Secas', 'Graciliano Ramos', '2024-04-02', '2024-04-10', 'Romance', 'Físico', 5],
    ['Frankenstein', 'Mary Shelley', '2024-08-01', '2024-08-19', 'Suspense', 'E-book', 4],
    ['O Cortiço', 'Aluísio Azevedo', '2024-11-03', '2024-11-21', 'Romance', 'Físico', 3],
    ['Duna', 'Frank Herbert', '2025-01-05', '2025-02-08', 'Fantasia', 'Físico', 5],
    ['Persuasão', 'Jane Austen', '2025-03-10', '2025-03-22', 'Romance', 'E-book', 4],
    ['Drácula', 'Bram Stoker', '2025-06-01', '2025-06-25', 'Suspense', 'Audiolivro', 4],
    ['O Alienista', 'Machado de Assis', '2025-09-12', '2025-09-14', 'Romance', 'Físico', 5],
    ['Ponciá Vicêncio', 'Conceição Evaristo', '2025-12-20', '2025-12-29', 'Romance', 'Físico', 5],
    ['Dom Casmurro', 'Machado de Assis', '2026-01-02', '2026-01-09', 'Romance', 'Físico', 5],
    ['O Hobbit', 'J. R. R. Tolkien', '2026-01-10', '2026-01-17', 'Fantasia', 'E-book', 4],
    ['Orgulho e Preconceito', 'Jane Austen', '2026-01-18', '2026-01-25', 'Romance', 'Audiolivro', 4],
    ['Quarto de Despejo', 'Carolina Maria de Jesus', '2026-01-26', '2026-01-31', 'Não ficção', 'Físico', 4],
    ['A Hora da Estrela', 'Clarice Lispector', '2026-02-05', '2026-02-09', 'Romance', 'Físico', 5],
    ['O Feiticeiro de Terramar', 'Ursula K. Le Guin', '2026-03-01', '2026-03-14', 'Fantasia', 'E-book', 4],
    ['E Não Sobrou Nenhum', 'Agatha Christie', '2026-05-08', '2026-05-12', 'Suspense', 'Físico', 5],
    ['Kindred', 'Octavia E. Butler', '2026-06-01', '2026-06-13', 'Fantasia', 'Físico', 5],
    ['Capitães da Areia', 'Jorge Amado', '2026-06-15', '2026-06-28', 'Romance', 'Físico', 3],
    ['Sapiens', 'Yuval Noah Harari', '2026-07-01', '2026-07-30', 'Não ficção', 'Audiolivro', 3],
    ['Coraline', 'Neil Gaiman', '2026-09-10', '2026-09-13', 'Fantasia', 'E-book', 4],
    ['Memórias Póstumas de Brás Cubas', 'Machado de Assis', '2026-10-02', '2026-10-20', 'Romance', 'Físico', 5],
    ['Torto Arado', 'Itamar Vieira Junior', '2026-12-15', '', 'Romance', 'E-book', 0],
  ].map(([titulo, autor, inicio, termino, genero, formato, nota], i) =>
    ({ id: String(i + 1), titulo, autor, inicio, termino, genero, formato, nota, capa: '' })),
};
