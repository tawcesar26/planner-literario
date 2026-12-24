// Capas prontas do Perfil, desenhadas com as cores do tema em uso.
const livro = (x, l, a, cor, faixa = 1) => `<g><rect x="${x}" y="${196 - a}" width="${l}" height="${a}" rx="3" fill="var(${cor})"/>${faixa ? `<path d="M${x + 5} ${210 - a}h${l - 10}M${x + 5} ${216 - a}h${l - 10}" stroke="var(--papel)" stroke-opacity=".55" stroke-width="2"/>` : ''}</g>`;
const fila = (ini) => [[0, 26, 120, '--cor'], [29, 20, 96, '--apoio-tinta'], [52, 32, 136, '--suave'], [87, 22, 108, '--cor'], [112, 28, 88, '--apoio-tinta'], [150, 24, 128, '--cor'], [177, 34, 104, '--suave'], [214, 20, 140, '--apoio-tinta'], [237, 26, 112, '--cor']].map(([x, l, a, c], i) => livro(ini + x, l, a, c, i % 3 !== 1)).join('');
const svg = (dentro) => `<svg viewBox="0 0 1200 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="1200" height="240" fill="var(--faixa)"/>${dentro}</svg>`;
const estrela = (x, y, r) => `<path d="M${x} ${y - r}q${r * 0.2} ${r * 0.8} ${r} ${r}q${-r * 0.8} ${r * 0.2} ${-r} ${r}q${-r * 0.2} ${-r * 0.8} ${-r} ${-r}q${r * 0.8} ${-r * 0.2} ${r} ${-r}z" fill="var(--cor)"/>`;
export const CAPAS_PRONTAS = {
  estante: ['Estante', svg(`${[20, 320, 620, 920].map(fila).join('')}<rect y="196" width="1200" height="44" fill="var(--apoio)"/><path d="M0 197h1200" stroke="var(--borda)" stroke-width="3"/>`)],
  ceu: ['Céu', svg(`<circle cx="600" cy="96" r="46" fill="var(--cor)"/><circle cx="620" cy="84" r="40" fill="var(--faixa)"/>${[[120, 70, 14], [250, 150, 9], [380, 60, 10], [480, 170, 13], [560, 200, 7], [720, 60, 9], [760, 160, 15], [880, 90, 10], [990, 170, 9], [1090, 70, 14]].map((e) => estrela(...e)).join('')}`)],
  lisa: ['Lisa', svg('')],
};
