// O Conde Pompom em movimento: o desenho separado em partes (img/pompom-partes.webp) e o que ele sabe fazer com elas.
// Cada parte: x, y, largura e altura no desenho de 622 x 500, e a posição dela no arquivo.
const FOLHA = [1024, 626], PARTES = {
  lua: [90, 13, 206, 282, 0, 0],
  corpo: [8, 236, 606, 256, 210, 0],
  cabeca: [248, 37, 263, 243, 0, 286],
  orelhaE: [150, 66, 177, 201, 267, 286],
  orelhaD: [439, 70, 149, 190, 448, 286],
  livro: [268, 300, 267, 165, 601, 286],
  peE: [236, 397, 85, 95, 872, 286],
  peD: [473, 397, 86, 93, 0, 533],
  olhoE: [302, 158, 58, 60, 90, 533],
  olhoD: [416, 157, 53, 60, 152, 533],
  medalha: [364, 264, 50, 55, 209, 533],
  sobE: [307, 129, 42, 25, 263, 533],
  sobD: [424, 129, 39, 24, 309, 533],
};
const p = (n) => { const [x, y, w, h, a, b] = PARTES[n]; return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${a} ${b} ${w} ${h}"><image href="img/pompom-partes.webp" width="${FOLHA[0]}" height="${FOLHA[1]}"/></svg>`; };
const g = (nome, dentro) => `<g data-b="${nome}">${dentro}</g>`;
const CORACAO = 'M0 6C-14-8-30 4-22 20Q-16 32 0 42 16 32 22 20C30 4 14-8 0 6Z', ESTRELA = 'M0-26q4 23 24 28-20 5-24 28-4-23-24-28 20-5 24-28z';
export const pompom = (atributos) => `<svg class="vivo" viewBox="0 0 622 500" ${atributos}>
  <defs><radialGradient id="luz"><stop offset="0" stop-color="#ffc56b" stop-opacity=".55"/><stop offset="1" stop-color="#ffc56b" stop-opacity="0"/></radialGradient></defs>
  ${g('lua', p('lua'))}<g transform="translate(52 188)"><path class="estrela" d="${ESTRELA}"/></g><g transform="translate(577 83)"><path class="estrela outra" d="${ESTRELA}"/></g>
  ${g('tudo', `<g class="respira">${p('corpo')}
    <g transform="translate(-50 -14)">${g('fogo', '<circle class="brilho" cx="163" cy="256" r="70" fill="url(#luz)"/><g class="chama"><path fill="#58150c" d="M163 226c3 14 22 26 22 42 0 12-10 18-22 18s-22-6-22-18c0-9 6-13 9-19l4 5c4-8 8-16 9-28z"/><path fill="#f79824" d="M163 238c3 11 16 20 16 31 0 9-7 13-16 13s-16-4-16-13c0-6 3-9 5-13l4 5c4-7 6-14 7-23z"/><path fill="#fedba5" d="M163 254c2 7 9 11 9 18 0 6-4 9-9 9s-9-3-9-9c0-7 7-11 9-18z"/><path fill="#3a1410" d="M160 272q3-4 6 0v14h-6z"/></g>')}${g('fumaca', '<path d="M163 250q-14-14 0-28t0-28"/>')}</g>
    ${g('cabeca', `${p('cabeca')}${g('boca', '<path fill="#4a0f1c" stroke="#2e0d12" stroke-width="5" stroke-linejoin="round" d="M371 236Q393 243 415 236 413 266 393 267 373 266 371 236Z"/><path fill="#f7787f" d="M379 257Q393 246 407 257 402 265 393 265 384 265 379 257Z"/>')}
      ${g('sobrancelhas', p('sobE') + p('sobD'))}${g('olhos', p('olhoE') + p('olhoD'))}
      <g class="palpebras" data-b="palpebras"><ellipse cx="330" cy="188" rx="30" ry="31"/><ellipse cx="442" cy="187" rx="27" ry="31"/><path d="M306 192q24 18 48 0M420 192q22 18 44 0"/></g>
      <g class="palpebras" data-b="felizes"><ellipse cx="330" cy="188" rx="30" ry="31"/><ellipse cx="442" cy="187" rx="27" ry="31"/><path d="M307 199q23-30 46 0M421 199q21-30 42 0"/></g>
      ${g('orelhaE', p('orelhaE'))}${g('orelhaD', p('orelhaD'))}`)}
    ${p('medalha')}${g('peE', p('peE'))}${g('livro', `${p('livro')}<g transform="translate(-50 -14)"><path class="folha" data-b="folha" d="M443 364Q490 343 538 330L530 318Q486 322 443 347Z"><animate attributeName="d" begin="indefinite" dur="1.5s" repeatCount="2" values="M443 364Q490 343 538 330L530 318Q486 322 443 347Z;M443 364Q484 346 525 337L521 284Q482 290 443 322Z;M443 364Q465 353 487 351L485 286Q464 294 443 314Z;M443 364Q445 359 447 363L447 288Q445 300 443 312Z;M443 364Q421 353 399 351L401 286Q422 294 443 314Z;M443 364Q402 346 361 337L365 284Q404 290 443 322Z;M443 364Q395 343 348 330L356 318Q399 322 443 347Z"/><animate attributeName="opacity" begin="indefinite" dur="3s" values="1;1"/></path></g>`)}${g('peD', p('peD'))}</g>`)}
  ${g('sono', '<path d="M470 40h26l-26 30h26M515-6h34l-34 40h34"/>')}
  ${[[250, 60], [400, 8], [540, 70]].map(([x, y], i) => `<g transform="translate(${x} ${y})">${g(`coracao${i}`, `<path class="coracaozinho" d="${CORACAO}"/>`)}</g>`).join('')}
  ${g('morcego', '<g class="asas"><path fill="#9a5bb0" stroke="#e9c8f2" stroke-width="4" stroke-linejoin="round" d="M0 8C-14-10-40-26-66-18-54-8-54 4-56 16-44 8-34 12-28 22-20 14-10 16 0 26 10 16 20 14 28 22 34 12 44 8 56 16 54 4 54-8 66-18 40-26 14-10 0 8Z"/></g><path fill="#9a5bb0" stroke="#e9c8f2" stroke-width="4" stroke-linejoin="round" d="M-13-4-12-24-4-14H4L12-24 13-4Q14 24 0 28-14 24-13-4Z"/><circle cx="-5" cy="0" r="3.5" fill="#2e0d12"/><circle cx="5" cy="0" r="3.5" fill="#2e0d12"/>')}
</svg>`;

/* ---------- movimentos ---------- */
let raiz = null, ocupado = false, vez = 0;
const parte = (n) => raiz.querySelector(`[data-b="${n}"]`);
// Um movimento interrompido nunca termina: assim, o resto dele não continua por cima do novo.
const mover = (n, quadros, duration, mais = {}) => { const e = parte(n); return e ? e.animate(quadros, { duration, easing: 'ease-in-out', ...mais }).finished.catch(() => new Promise(() => {})) : Promise.resolve(); };
const gira = (n, graus, tempo, mais) => mover(n, graus.map((a) => ({ transform: `rotate(${a}deg)` })), tempo, mais);
const anda = (n, pontos, tempo, mais) => mover(n, pontos.map(([x, y, offset]) => ({ transform: `translate(${x}px, ${y}px)`, ...(offset !== undefined && { offset }) })), tempo, mais);
const mostra = (n, tempo, borda = 0.03) => mover(n, [{ opacity: 0 }, { opacity: 1, offset: borda }, { opacity: 1, offset: 1 - borda }, { opacity: 0 }], tempo, { easing: 'linear' });
const orelhas = (a, tempo, mais) => Promise.all([gira('orelhaE', a, tempo, mais), gira('orelhaD', a.map((x) => -x), tempo, mais)]);
const folhear = () => parte('folha')?.querySelectorAll('animate').forEach((a) => a.beginElement());
const coracoes = () => Promise.all([0, 1, 2].map((i) => mover(`coracao${i}`, [{ opacity: 0, transform: 'translateY(40px) scale(.3)' }, { opacity: 1, transform: 'translateY(0) scale(1)', offset: 0.35 }, { opacity: 0, transform: 'translateY(-60px) scale(.8)' }], 1500, { delay: i * 220 })));
const falar = (tempo) => mover('boca', [{ opacity: 1, transform: 'scaleY(.15)' }, { opacity: 1, transform: 'scaleY(1)' }], 130, { direction: 'alternate', iterations: 2 * Math.round(tempo / 260) });

const ATOS = {
  // Inclina a cabeça, curioso; as orelhas chegam depois.
  curioso: () => { const l = Math.random() < 0.5 ? 1 : -1, t = 2200; return Promise.all([gira('cabeca', [0, 7 * l, 7 * l, 7 * l, 0], t), anda('sobrancelhas', [[0, 0], [0, -9, 0.25], [0, -9, 0.75], [0, 0]], t), gira('orelhaE', [0, -9 * l, 4 * l, 0, 0], t, { delay: 120 }), gira('orelhaD', [0, -9 * l, 4 * l, 0, 0], t, { delay: 120 })]); },
  orelhas: async () => { await gira('orelhaE', [0, 20, 0, 14, 0], 800); await gira('orelhaD', [0, -20, 0, -14, 0], 800); await orelhas([0, 22, -5, 18, 0], 900); },
  // Olha para um lado e para o outro.
  olhar: () => { const x = [[0, 0], [-8, 0, 0.12], [-8, 0, 0.42], [8, 0, 0.55], [8, 0, 0.88], [0, 0]]; return Promise.all([anda('olhos', x, 2600), gira('cabeca', [0, -3, -3, 3, 3, 0], 2600)]); },
  ler: () => { folhear(); return Promise.all([anda('olhos', [[0, 0], [-6, 7, 0.1], [6, 7, 0.35], [-6, 7, 0.45], [6, 7, 0.7], [-6, 7, 0.8], [0, 0]], 3200), anda('cabeca', [[0, 0], [0, 6, 0.1], [0, 6, 0.85], [0, 0]], 3200)]); },
  // Some atrás do livro, espia e volta.
  esconder: () => { const t = 3400; return Promise.all([anda('livro', [[0, 0], [0, -138, 0.14], [0, -138, 0.42], [0, -76, 0.52], [0, -76, 0.82], [0, 0]], t), anda('olhos', [[0, 0], [0, 0, 0.55], [-8, 0, 0.6], [8, 0, 0.72], [0, 0, 0.82], [0, 0]], t), mover('sobrancelhas', [{ transform: 'none' }, { transform: 'none', offset: 0.5 }, { transform: 'translateY(-10px)', offset: 0.58 }, { transform: 'translateY(-10px)', offset: 0.8 }, { transform: 'none' }], t), orelhas([0, -5, -5, 12, 12, 0], t)]); },
  pes: () => Promise.all([gira('peE', [0, -13, 5, -13, 5, 0], 1600), gira('peD', [0, 13, -5, 13, -5, 0], 1600, { delay: 160 }), gira('cabeca', [0, -3, 3, -3, 3, 0], 1700)]),
  // A cabeça vai pesando, ele dorme e acorda num susto.
  cochilar: async () => {
    const t = 4600; mover('sono', [{ opacity: 0, transform: 'translate(-20px, 30px) scale(.6)' }, { opacity: 0, transform: 'translate(-20px, 30px) scale(.6)', offset: 0.25 }, { opacity: 1, transform: 'none', offset: 0.45 }, { opacity: 1, transform: 'translate(8px, -8px)', offset: 0.8 }, { opacity: 0, transform: 'translate(14px, -16px)', offset: 0.88 }, { opacity: 0 }], t);
    await Promise.all([mover('palpebras', [{ opacity: 0 }, { opacity: 1, offset: 0.02 }, { opacity: 0, offset: 0.06 }, { opacity: 0, offset: 0.1 }, { opacity: 1, offset: 0.12 }, { opacity: 1 }], t, { easing: 'linear' }), mover('cabeca', [{ transform: 'none' }, { transform: 'translateY(6px) rotate(3deg)', offset: 0.2 }, { transform: 'translateY(2px) rotate(2deg)', offset: 0.35 }, { transform: 'translateY(13px) rotate(6deg)', offset: 0.55 }, { transform: 'translateY(13px) rotate(6deg)' }], t), orelhas([0, -5, -6, -6], t)]);
    await Promise.all([mover('cabeca', [{ transform: 'translateY(13px) rotate(6deg)' }, { transform: 'translateY(-9px) rotate(-2deg)', offset: 0.35 }, { transform: 'none' }], 600), orelhas([-6, 26, 0], 600), anda('sobrancelhas', [[0, 0], [0, -11], [0, -11], [0, 0]], 1100)]);
  },
  rir: () => Promise.all([mostra('felizes', 2200), coracoes(), falar(1300), anda('cabeca', [[0, 0], [0, -7], [0, 3], [0, -7], [0, 3], [0, -5], [0, 0]], 1500), orelhas([0, 10, 0, 10, 0, 6, 0], 1500)]),
  // Um morcego passa voando, e ele acompanha com os olhos.
  morcego: () => { const t = 3600; return Promise.all([mover('morcego', [{ opacity: 1, transform: 'translate(-70px, 150px) scale(1.2)' }, { opacity: 1, transform: 'translate(120px, 30px) scale(1.3)' }, { opacity: 1, transform: 'translate(330px, 50px) scale(1.4)' }, { opacity: 1, transform: 'translate(520px, 15px) scale(1.3)' }, { opacity: 1, transform: 'translate(620px, 40px) scale(1.2)', offset: 0.88 }, { opacity: 0, transform: 'translate(720px, 60px) scale(1.2)' }], t, { easing: 'linear' }), anda('olhos', [[0, 0], [-8, -3, 0.12], [-7, -6, 0.3], [0, -8, 0.5], [8, -5, 0.75], [8, 0, 0.9], [0, 0]], t), gira('cabeca', [0, -5, -2, 4, 5, 0], t), anda('sobrancelhas', [[0, 0], [0, -9, 0.15], [0, -9, 0.85], [0, 0]], t)]); },
  // A vela apaga, solta fumaça e acende de novo.
  vela: () => { const t = 3000; return Promise.all([mover('fogo', [{ opacity: 1 }, { opacity: 0, offset: 0.06 }, { opacity: 0, offset: 0.72 }, { opacity: 1, offset: 0.78 }, { opacity: 1 }], t, { easing: 'linear' }), mover('fumaca', [{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 0.9, transform: 'none', offset: 0.15 }, { opacity: 0, transform: 'translateY(-34px)', offset: 0.6 }, { opacity: 0 }], t), anda('olhos', [[0, 0], [-9, 5, 0.15], [-9, 5, 0.82], [0, 0]], t), gira('cabeca', [0, -5, -5, -5, 0], t), anda('sobrancelhas', [[0, 0], [0, -10, 0.12], [0, -4, 0.7], [0, 0]], t)]); },
  pular: () => Promise.all([mover('tudo', [{ transform: 'none' }, { transform: 'scale(1.05, .92)', offset: 0.18 }, { transform: 'translateY(-46px) scale(.97, 1.04)', offset: 0.5 }, { transform: 'scale(1.06, .93)', offset: 0.8 }, { transform: 'none' }], 700), orelhas([0, -4, 26, -6, 0], 800), gira('peE', [0, 0, -14, 0], 700), gira('peD', [0, 0, 14, 0], 700)]),
};
const NOMES = Object.keys(ATOS);
// O gesto que combina com a fala; sem um certo, qualquer um dos tranquilos.
const COMBINA = [[/vela/, 'vela'], [/Shhh|Spoiler/, 'esconder'], [/[Vv]ampiro|não mordo|castelo|vilões/, 'morcego'], [/orelhas/, 'orelhas'], [/capítulo|página|Reler/, 'ler'], [/ritmo|manta|espera/, 'cochilar'], [/penso em|orgulho|petisco|é sua|alcançou|linda/, 'rir'], [/Au!|Dez|dispor/, 'pes'], [/chorar|chato|\?/, 'curioso']];
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
async function agir(nome) {
  raiz = document.querySelector('.companhia .vivo');
  if (!raiz || calmo.matches) return;
  const minha = ++vez; ocupado = true;
  raiz.getAnimations({ subtree: true }).forEach((a) => { if (!a.animationName) a.cancel(); });
  await ATOS[nome](); if (minha === vez) ocupado = false;
}
export async function dizer(fala, toque) {
  const ato = COMBINA.find(([r]) => r.test(fala))?.[1] || 'olhar';
  if (toque) await agir('pular');
  await Promise.all([agir(ato), ato === 'rir' || calmo.matches || !raiz ? null : falar(Math.min(1800, 500 + fala.length * 16))]);
}
// Parado, ele faz uma coisa diferente a cada poucos segundos, sem repetir até passar por todas.
let fila = [], proximo = Date.now() + 2500;
export function vidaPropria() {
  if ((ocupado && raiz?.isConnected) || document.hidden) { proximo = Math.max(proximo, Date.now() + 2500); return; }
  if (Date.now() < proximo) return;
  const v = document.querySelector('.companhia .vivo'), r = v?.getBoundingClientRect();
  if (!v || v.closest('[inert]') || r.bottom < 0 || r.top > innerHeight) return;
  if (!fila.length) fila = NOMES.filter((n) => n !== 'pular').sort(() => Math.random() - 0.5);
  agir(fila.pop()); proximo = Date.now() + 2500;
}
