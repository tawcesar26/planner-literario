// Temas, cores, letras e cantos.
import { estado } from './dados/estado.js';

export const TEMAS = {
  ameixa: 'Ameixa', lavanda: 'Lavanda', rosa: 'Rosa', cereja: 'Cereja', terracota: 'Terracota', pessego: 'Pêssego', vintage: 'Vintage',
  mel: 'Mel', oliva: 'Oliva', salvia: 'Sálvia', menta: 'Menta', oceano: 'Oceano', ceu: 'Céu',
  orquidea: 'Orquídea', cafe: 'Café', areia: 'Areia', ardosia: 'Ardósia', papel: 'Papel',
  // De fundo escuro.
  grafite: 'Grafite', carvao: 'Carvão', espresso: 'Espresso', vela: 'Vela', brasa: 'Brasa', vinho: 'Vinho',
  noite: 'Noite', uva: 'Uva', meianoite: 'Meia-noite', abismo: 'Abismo', floresta: 'Floresta', musgo: 'Musgo',
};
// Cada cor que pode ser trocada por cima do tema: [nome, onde aparece].
export const CORES = {
  cor: ['Principal', 'Botões, links e gráficos'], faixa: ['Destaque', 'Botões claros e realces'],
  fundo: ['Fundo', 'Atrás de tudo'], papel: ['Cartões', 'Caixas e janelas'],
  tinta: ['Texto', 'Títulos e textos'], suave: ['Texto de apoio', 'Datas e legendas'],
  borda: ['Linhas', 'Divisões e contornos'], apoio: ['Etiquetas', 'Gêneros e formatos'],
};
export const corValida = (x) => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x);
const contraste = (a, b) => {
  const luz = (h) => [1, 3, 5].reduce((s, i, n) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return s + [0.2126, 0.7152, 0.0722][n] * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); }, 0.05);
  const x = luz(a), y = luz(b); return Math.max(x, y) / Math.min(x, y);
};
export const corAtual = (k) => { const v = getComputedStyle(document.documentElement).getPropertyValue(`--${k}`).trim(); return v.length === 4 ? v.replace(/[0-9a-f]/gi, '$&$&') : v; };
const legivel = (fundo) => (contraste('#ffffff', fundo) >= contraste('#1f151b', fundo) ? '#ffffff' : '#1f151b');
// Em fundo escuro, o nome da logomarca fica claro.
export const logo = () => (legivel(corAtual('fundo')) === '#ffffff' ? 'img/logo-escura.webp' : 'img/logo.webp');
export function aplicarCores(cores) {
  const e = document.documentElement.style, por = (k, v) => (v ? e.setProperty(`--${k}`, v) : e.removeProperty(`--${k}`));
  Object.keys(CORES).forEach((k) => por(k, cores[k]));
  // O texto dos botões e das etiquetas acompanha a cor escolhida, para continuar legível.
  por('sobre-cor', cores.cor && legivel(cores.cor)); por('apoio-tinta', cores.apoio && legivel(cores.apoio));
  e.colorScheme = cores.papel ? (legivel(cores.papel) === '#ffffff' ? 'dark' : 'light') : '';
  // No app instalado, a barra do celular acompanha o fundo.
  document.querySelector('meta[name="theme-color"]').content = corAtual('fundo');
  document.querySelectorAll('.logo').forEach((i) => { if (i.getAttribute('src') !== logo()) i.src = logo(); });
}
// Pares que aparecem juntos no site. Abaixo de 4,5 a leitura fica difícil.
const PARES = [['tinta', 'papel'], ['tinta', 'fundo'], ['suave', 'papel'], ['suave', 'fundo'], ['cor', 'papel'], ['cor', 'fundo'], ['cor', 'faixa']];
export function avisoCores() {
  const ruins = PARES.filter(([x, y]) => contraste(corAtual(x), corAtual(y)) < 4.5).map(([x, y]) => `${CORES[x][0]} sobre ${CORES[y][0]}`);
  return ruins.length ? `Pode ficar difícil de ler: ${ruins.join(', ')}. Escolha tons mais diferentes entre si.` : '';
}
export const FONTES = { classica: 'Clássica', moderna: 'Moderna', maquina: 'Máquina' };
export const CANTOS = { redondos: 'Redondos', retos: 'Retos' };
export const CORES_MESES = {
  planilha: ['Vivas', [...estado.config.coresMeses]],
  suaves: ['Suaves', ['#a9d6f5', '#f7c1c1', '#e3a2b8', '#b5e3c6', '#dfbdf0', '#c9e3a5', '#f8dc92', '#f5c3e6', '#f3a6a0', '#c0d8f0', '#e0dd9a', '#a5cfb8']],
  vintage: ['Vintage', ['#e8b5b2', '#d99491', '#cd7778', '#c75b60', '#e58b80', '#d87568', '#bc625f', '#a94e54', '#d6a18d', '#c58b7c', '#a96d70', '#79464f']],
  tema: ['Cor do tema', Array(12).fill('')],
};
// Os conjuntos prontos não mudam. As cores da pessoa ficam à parte, para continuarem lá quando ela experimenta um pronto.
const pronto = (cores) => Object.keys(CORES_MESES).find((k) => String(CORES_MESES[k][1]) === String(cores));
export const conjuntoMeses = () => { const { coresMeses: c, mesesProprios: p } = estado.config; return (p && String(p) === String(c)) || !pronto(c) ? 'proprias' : pronto(c); };
export function usarMeses(k) {
  const c = estado.config;
  if (k === 'proprias') { c.mesesProprios ??= [...c.coresMeses]; c.coresMeses = [...c.mesesProprios]; return; }
  // Cópia que ninguém editou não precisa ser guardada; cores editadas antes de existir Personalizadas passam a ser.
  if (conjuntoMeses() === 'proprias') c.mesesProprios = pronto(c.coresMeses) ? null : [...c.coresMeses];
  c.coresMeses = [...CORES_MESES[k][1]];
}
/** Recomeça Personalizadas pelas cores de um conjunto pronto. */
export const BASES_MESES = ['planilha', 'suaves', 'vintage'];
export function basearMeses(k) { const c = estado.config; c.coresMeses = [...CORES_MESES[k][1]]; c.mesesProprios = [...c.coresMeses]; }
export function pintarMes(i, cor) { const c = estado.config; c.coresMeses[i] = cor; c.mesesProprios = [...c.coresMeses]; }
export const corMes = (i) => `--mes:${/^#[0-9a-f]{6}$/i.test(estado.config.coresMeses[i]) ? estado.config.coresMeses[i] : 'var(--cor)'}`;
