// O Conde Pompom em movimento: o desenho separado em partes (src/img/pompom-partes.webp) e o que ele sabe fazer com elas.
import { gestoDe } from './dialogos.js';
// Importado daqui, o arquivo ganha um nome novo a cada mudança. Com nome fixo, o navegador usaria o desenho antigo guardado.
import folha from './img/pompom-partes.webp';

// Cada parte: x, y, largura e altura no desenho de 622 x 500, e a posição dela no arquivo.
const FOLHA = [1024, 698], PARTES = {
  lua: [90, 13, 270, 282, 0, 0],
  corpo: [105, 236, 509, 256, 274, 0],
  cabeca: [248, 37, 263, 243, 0, 286],
  pilha: [8, 255, 213, 204, 267, 286],
  orelhaE: [150, 66, 177, 201, 484, 286],
  orelhaD: [439, 70, 149, 190, 665, 286],
  livro: [268, 300, 267, 165, 0, 533],
  peE: [236, 397, 85, 95, 271, 533],
  peD: [473, 397, 86, 93, 360, 533],
  olhoE: [302, 158, 58, 60, 450, 533],
  olhoD: [416, 157, 53, 60, 512, 533],
  medalha: [364, 264, 50, 55, 569, 533],
  sobE: [307, 129, 42, 25, 623, 533],
  sobD: [424, 129, 39, 24, 669, 533],
};
const p = (n) => { const [x, y, w, h, a, b] = PARTES[n]; return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${a} ${b} ${w} ${h}"><image href="${folha}" width="${FOLHA[0]}" height="${FOLHA[1]}"/></svg>`; };
const g = (nome, dentro) => `<g data-b="${nome}">${dentro}</g>`;
const CORACAO = 'M0 6C-14-8-30 4-22 20Q-16 32 0 42 16 32 22 20C30 4 14-8 0 6Z', ESTRELA = 'M0-26q4 23 24 28-20 5-24 28-4-23-24-28 20-5 24-28z';
// Desenhos da cena do baú: ele de pé e de costas, debruçado, o baú e o que sai de lá.
const T = 'stroke="#2e0d12" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"', PELO = '#f6bd8b', CLARO = '#ffead6';
const OSSO = 'M-46-9C-50-28-76-24-72-8-86-4-82 18-68 16-64 30-46 26-46 11H46C46 26 64 30 68 16 82 18 86-4 72-8 76-24 50-28 46-9Z';
const COSTAS = `<g fill="${CLARO}" ${T}><ellipse cx="345" cy="468" rx="36" ry="20"/><ellipse cx="435" cy="468" rx="36" ry="20"/><path fill="${PELO}" d="M308 400Q300 462 352 464 380 464 390 448 400 464 428 464 480 462 472 400Z"/></g>
  <path fill="#5f2157" ${T} d="M305 240C275 320 250 380 232 432Q274 414 310 436 350 414 390 436 430 414 470 436 506 414 548 432C530 380 505 320 475 240Z"/><path fill="none" stroke="#8a3377" stroke-width="7" stroke-linecap="round" d="M330 300Q316 360 310 408M390 310V408M450 300Q464 360 470 408"/>
  ${g('nuca', `<path fill="${PELO}" ${T} d="M388 44C300 44 274 110 268 190 264 250 320 278 388 278S512 250 508 190C502 110 476 44 388 44Z"/><path fill="${CLARO}" d="M388 50C350 50 346 90 360 130 372 170 372 200 388 224 404 200 404 170 416 130 430 90 426 50 388 50Z"/>${p('orelhaE')}${p('orelhaD')}`)}
  <path fill="#b51c48" ${T} d="M248 238Q388 306 530 238L508 292Q388 336 270 292Z"/>`;
const perna = (lado, x, pe, dx) => g(`perna${lado}`, `<path fill="${PELO}" ${T} d="M${x - 34} 380V440H${x + 34}V380Z"/><g transform="translate(${dx} 0)">${p(pe)}</g>`);
const BUMBUM = `<path fill="#5f2157" ${T} d="M290 300Q390 226 490 300L556 404Q524 388 498 408L470 330H310L282 408Q256 388 224 404Z"/>${perna('E', 335, 'peE', 58)}${perna('D', 445, 'peD', -71)}
  <path fill="${PELO}" ${T} d="M390 268C334 262 296 292 286 332L268 344 282 352 278 374 262 384 281 392C292 424 344 440 390 424 436 440 488 424 499 392L518 384 502 374 498 352 512 344 494 332C484 292 446 262 390 268Z"/><path fill="${CLARO}" d="M390 342C352 318 306 344 306 378 308 412 356 424 390 412 424 424 472 412 474 378 474 344 428 318 390 342Z"/><path fill="none" ${T} d="M390 420Q386 404 390 388"/>
  <g data-b="rabo"><path fill="${PELO}" ${T} d="M372 330C346 286 350 226 398 196 436 226 432 290 408 330 398 344 382 344 372 330Z"/><path fill="${CLARO}" d="M361 248C366 226 380 210 398 201 412 212 421 228 423 250 410 240 402 258 392 246 382 258 372 240 361 248Z"/></g>`;
const BAU = `${g('tampa', `<path fill="#7a4423" ${T} d="M256 350V332Q256 312 280 312H500Q524 312 524 332V350Z"/><path fill="#f0a63c" d="M296 316h20v30h-20zM464 316h20v30h-20z"/>`)}<path fill="#3a1410" ${T} d="M262 344H518V372H262Z"/>
  ${[0, 1, 2, 3].map((i) => g(`coisa${i}`, [`<path fill="${CLARO}" ${T} d="${OSSO}" transform="scale(.6)"/>`, `<circle r="25" fill="#ff7d8c" ${T}/><path fill="none" stroke="#fff" stroke-width="5" d="M-21-7Q0 7 21-7"/>`, `<path fill="#6fb6d8" ${T} d="M-14-34H14V2L36 18Q38 34 20 34H4Q-14 26-14 6Z"/><path stroke="#fff" stroke-width="7" d="M-10-22H10"/>`, `<path fill="#3f8f6b" ${T} d="M-26-32H26V32H-26Z"/><path stroke="#f0a63c" stroke-width="6" d="M-12-28V28"/>`][i])).join('')}`;
const FRENTE_BAU = `<path fill="#9a5a2e" ${T} d="M254 358H526V486H254Z"/><path fill="none" stroke="#7a4423" stroke-width="6" d="M262 400H518M262 442H518"/><path fill="#f0a63c" d="M294 362h22v120h-22zM464 362h22v120h-22z"/>`;
// Desenhos da cena do morcego: a capa que fecha na frente dele, a fumaça, o livro que cai e ele de asas, com a mesma cabeça em tamanho menor.
const espelho = (dentro) => `<g transform="matrix(-1 0 0 1 780 0)">${dentro}</g>`;
const ABA = `<path fill="#5f2157" ${T} d="M262 240Q330 214 402 226L410 484Q372 462 336 484 296 462 256 484 214 464 172 482C206 420 244 330 262 240Z"/><path fill="none" stroke="#8a3377" stroke-width="7" stroke-linecap="round" d="M296 262Q284 360 250 440M346 254Q344 360 332 446"/><ellipse cx="318" cy="234" rx="25" ry="20" fill="${CLARO}" ${T}/>`;
const CAPA = g('abaD', espelho(ABA)) + g('abaE', ABA);
const CAIDO = `<path fill="${CLARO}" ${T} d="M290 434H490V470H290Z"/><path fill="none" stroke="#d9a878" stroke-width="4" d="M316 447H486M316 458H486"/><path fill="#5f2a7a" ${T} d="M500 416H304Q270 416 270 451 270 486 304 486H500V466H306Q290 466 290 451 290 436 306 436H500Z"/><path fill="#f0a63c" d="M440 420h16v12h-16zM440 470h16v12h-16z"/>`;
const ASA = `<path fill="#6d2766" ${T} d="M356 292C300 214 190 150 62 146 88 196 66 250 18 296 84 286 122 312 130 360 172 328 216 338 236 384 272 350 312 346 356 362Z"/><path fill="none" stroke="#a24a92" stroke-width="7" stroke-linecap="round" d="M336 302Q220 226 100 172M332 316Q230 290 138 338M336 332Q280 336 240 364"/>`;
const olhinhos = (d) => `<ellipse cx="330" cy="188" rx="30" ry="31" fill="#fbd0a7"/><ellipse cx="442" cy="187" rx="29" ry="31" fill="#fbd0a7"/>${d ? `<path fill="none" ${T} d="${d}"/>` : ''}`;
const VAMPIRO = `<g transform="scale(.48) translate(-388 -230)">${g('asaE', ASA)}${g('asaD', espelho(ASA))}<ellipse cx="360" cy="386" rx="23" ry="17" fill="${CLARO}" ${T}/><ellipse cx="416" cy="386" rx="23" ry="17" fill="${CLARO}" ${T}/><ellipse cx="388" cy="322" rx="64" ry="62" fill="${PELO}" ${T}/><ellipse cx="388" cy="332" rx="38" ry="42" fill="${CLARO}"/>
  <path fill="#b51c48" ${T} d="M284 244Q388 304 492 244L474 300Q388 334 302 300Z"/>${p('cabeca')}${p('sobE')}${p('sobD')}${p('olhoE')}${p('olhoD')}${g('alegre', olhinhos('M307 199q23-30 46 0M421 199q21-30 42 0'))}${g('pontaE', p('orelhaE'))}${g('pontaD', p('orelhaD'))}${p('medalha')}</g>`;
const NUVEM = `<path fill="#e4cdec" ${T} d="M-60 78C-112 92-150 52-128 12-168-18-140-78-92-70-78-124-10-134 18-96 62-126 122-94 112-46 158-32 160 30 116 44 112 88 56 108 22 80-4 106-46 102-60 78Z"/><path fill="none" stroke="#b58cc4" stroke-width="8" stroke-linecap="round" d="M-84-20Q-70-50-38-42M20-50Q56-58 66-24M-50 38Q-24 58 4 38M52 40Q78 34 80 10"/>`;
const ESPIRAL = `<path fill="none" stroke="#2e0d12" stroke-width="6" stroke-linecap="round" d="M0 0a5 5 0 0 1 10 0a10 10 0 0 1-20 0a15 15 0 0 1 30 0a20 20 0 0 1-40 0"/>`;
export const pompom = (atributos) => `<svg class="vivo" viewBox="0 0 622 500" ${atributos}>
  <defs><radialGradient id="luz"><stop offset="0" stop-color="#ffc56b" stop-opacity=".55"/><stop offset="1" stop-color="#ffc56b" stop-opacity="0"/></radialGradient></defs>
  ${g('lua', p('lua'))}<g transform="translate(52 188)"><path class="estrela" d="${ESTRELA}"/></g><g transform="translate(577 83)"><path class="estrela outra" d="${ESTRELA}"/></g>
  ${g('tudo', `<g class="respira">${p('pilha')}
    <g transform="translate(-50 -14)">${g('fogo', '<circle class="brilho" cx="163" cy="256" r="70" fill="url(#luz)"/><g class="chama"><path fill="#58150c" d="M163 226c3 14 22 26 22 42 0 12-10 18-22 18s-22-6-22-18c0-9 6-13 9-19l4 5c4-8 8-16 9-28z"/><path fill="#f79824" d="M163 238c3 11 16 20 16 31 0 9-7 13-16 13s-16-4-16-13c0-6 3-9 5-13l4 5c4-7 6-14 7-23z"/><path fill="#fedba5" d="M163 254c2 7 9 11 9 18 0 6-4 9-9 9s-9-3-9-9c0-7 7-11 9-18z"/><path fill="#3a1410" d="M160 272q3-4 6 0v14h-6z"/></g>')}${g('fumaca', '<path d="M163 250q-14-14 0-28t0-28"/>')}</g>
    ${g('bau', BAU + FRENTE_BAU)}${g('caido', CAIDO)}${g('costas', COSTAS)}${g('bumbum', BUMBUM)}
    ${g('frente', `${p('corpo')}${g('cabeca', `${p('cabeca')}${g('boca', '<path fill="#4a0f1c" stroke="#2e0d12" stroke-width="5" stroke-linejoin="round" d="M371 236Q393 243 415 236 413 266 393 267 373 266 371 236Z"/><path fill="#f7787f" d="M379 257Q393 246 407 257 402 265 393 265 384 265 379 257Z"/>')}
      ${g('sobrancelhas', p('sobE') + p('sobD'))}${g('olhos', p('olhoE') + p('olhoD'))}
      <g class="palpebras" data-b="palpebras"><ellipse cx="330" cy="188" rx="30" ry="31"/><ellipse cx="442" cy="187" rx="29" ry="31"/><path d="M306 192q24 18 48 0M420 192q22 18 44 0"/></g>
      <g class="palpebras" data-b="felizes"><ellipse cx="330" cy="188" rx="30" ry="31"/><ellipse cx="442" cy="187" rx="29" ry="31"/><path d="M307 199q23-30 46 0M421 199q21-30 42 0"/></g>
      ${g('tonto', `${olhinhos()}<g transform="translate(330 188)">${g('giroE', ESPIRAL)}</g><g transform="translate(442 187)">${g('giroD', ESPIRAL)}</g>`)}
      ${g('orelhaE', p('orelhaE'))}${g('orelhaD', p('orelhaD'))}<g transform="translate(393 250)">${g('osso', `<path fill="${CLARO}" ${T} d="${OSSO}"/>`)}</g>`)}
    ${p('medalha')}${g('peE', p('peE'))}${g('livro', `${p('livro')}<g transform="translate(-50 -14)"><path class="folha" data-b="folha" d="M443 364Q490 343 538 330L530 318Q486 322 443 347Z"><animate attributeName="d" begin="indefinite" dur="1.5s" repeatCount="2" values="M443 364Q490 343 538 330L530 318Q486 322 443 347Z;M443 364Q484 346 525 337L521 284Q482 290 443 322Z;M443 364Q465 353 487 351L485 286Q464 294 443 314Z;M443 364Q445 359 447 363L447 288Q445 300 443 312Z;M443 364Q421 353 399 351L401 286Q422 294 443 314Z;M443 364Q402 346 361 337L365 284Q404 290 443 322Z;M443 364Q395 343 348 330L356 318Q399 322 443 347Z"/><animate attributeName="opacity" begin="indefinite" dur="3s" values="1;1"/></path></g>`)}${g('peD', p('peD'))}${g('capa', CAPA)}`)}</g>`)}
  ${g('sono', '<path d="M470 40h26l-26 30h26M515-6h34l-34 40h34"/>')}
  ${[[250, 60], [400, 8], [540, 70]].map(([x, y], i) => `<g transform="translate(${x} ${y})">${g(`coracao${i}`, `<path class="coracaozinho" d="${CORACAO}"/>`)}</g>`).join('')}
  ${g('vampiro', VAMPIRO)}${g('nuvem', NUVEM)}
  ${[0, 1, 2, 3, 4, 5].map((i) => g(`puf${i}`, `<circle r="26" fill="#e4cdec" ${T}/>`)).join('')}${[0, 1, 2].map((i) => g(`volta${i}`, `<path fill="#fdaf4d" stroke="#2e0d12" stroke-width="5" stroke-linejoin="round" d="${ESTRELA}"/>`)).join('')}
  ${g('morcego', '<g data-b="asas"><path fill="#9a5bb0" stroke="#e9c8f2" stroke-width="4" stroke-linejoin="round" d="M0 8C-14-10-40-26-66-18-54-8-54 4-56 16-44 8-34 12-28 22-20 14-10 16 0 26 10 16 20 14 28 22 34 12 44 8 56 16 54 4 54-8 66-18 40-26 14-10 0 8Z"/></g><path fill="#9a5bb0" stroke="#e9c8f2" stroke-width="4" stroke-linejoin="round" d="M-13-4-12-24-4-14H4L12-24 13-4Q14 24 0 28-14 24-13-4Z"/><circle cx="-5" cy="0" r="3.5" fill="#2e0d12"/><circle cx="5" cy="0" r="3.5" fill="#2e0d12"/>')}
</svg>`;

/* ---------- movimentos ---------- */
let raiz = null, ocupado = false, vez = 0, daFala = false, encenada = [];
const parte = (n) => raiz.querySelector(`[data-b="${n}"]`);
// Um movimento interrompido nunca termina: assim, o resto dele não continua por cima do novo.
const mover = (n, quadros, duration, mais = {}) => { const e = parte(n); return e ? e.animate(quadros, { duration, easing: 'ease-in-out', ...mais }).finished.catch(() => new Promise(() => {})) : Promise.resolve(); };
const gira = (n, graus, tempo, mais) => mover(n, graus.map((a) => ({ transform: `rotate(${a}deg)` })), tempo, mais);
const anda = (n, pontos, tempo, mais) => mover(n, pontos.map(([x, y, offset]) => ({ transform: `translate(${x}px, ${y}px)`, ...(offset !== undefined && { offset }) })), tempo, mais);
const mostra = (n, tempo, borda = 0.03) => mover(n, [{ opacity: 0 }, { opacity: 1, offset: borda }, { opacity: 1, offset: 1 - borda }, { opacity: 0 }], tempo, { easing: 'linear' });
const orelhas = (a, tempo, mais) => Promise.all([gira('orelhaE', a, tempo, mais), gira('orelhaD', a.map((x) => -x), tempo, mais)]);
const folhear = () => parte('folha')?.querySelectorAll('animate').forEach((a) => a.beginElement());
const coracoes = (espera = 0) => Promise.all([0, 1, 2].map((i) => mover(`coracao${i}`, [{ opacity: 0, transform: 'translateY(40px) scale(.3)' }, { opacity: 1, transform: 'translateY(0) scale(1)', offset: 0.35 }, { opacity: 0, transform: 'translateY(-60px) scale(.8)' }], 1500, { delay: espera + i * 220 })));
const falar = (tempo) => mover('boca', [{ opacity: 1, transform: 'scaleY(.15)' }, { opacity: 1, transform: 'scaleY(1)' }], 130, { direction: 'alternate', iterations: 2 * Math.round(tempo / 260) });

// Cenas longas: cada parte segue uma lista de marcos, com o instante (em ms), a posição e, se ela aparece ou some, a opacidade.
const roteiro = (t) => (n, ...marcos) => mover(n, marcos.map(([ms, transform, opacity]) => ({ offset: ms / t, easing: 'ease-in-out', transform, ...(opacity !== undefined && { opacity }) })), t, { easing: 'linear' });
// A nuvem cobre a troca de um desenho pelo outro, e as bolinhas de fumaça se espalham.
const puf = (delay) => Promise.all([
  mover('nuvem', [[0, 0.2, 0], [0.12, 0.9, 1], [0.3, 1.25, 1], [0.6, 1.4, 1], [1, 1.7, 0]].map(([offset, k, opacity]) => ({ offset, opacity, transform: `translate(390px, 310px) rotate(${k * 14}deg) scale(${k})` })), 950, { delay }),
  ...[0, 1, 2, 3, 4, 5].map((i) => { const a = (i * 60 - 60) * Math.PI / 180, em = (d, k) => `translate(${390 + Math.cos(a) * d}px, ${300 + Math.sin(a) * d * 0.8}px) scale(${k})`; return mover(`puf${i}`, [{ opacity: 0, transform: em(60, 0.4) }, { opacity: 1, transform: em(150, 1.1), offset: 0.3 }, { opacity: 0, transform: em(250, 0.3) }], 900, { delay: delay + 120, easing: 'ease-out' }); }),
]);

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
  morcego: () => { const t = 3600; return Promise.all([mover('asas', [{ transform: 'scaleY(1.1)' }, { transform: 'scaleY(.25)' }], 220, { iterations: 17, direction: 'alternate' }), mover('morcego', [{ opacity: 1, transform: 'translate(-70px, 150px) scale(1.2)' }, { opacity: 1, transform: 'translate(120px, 30px) scale(1.3)' }, { opacity: 1, transform: 'translate(330px, 50px) scale(1.4)' }, { opacity: 1, transform: 'translate(520px, 15px) scale(1.3)' }, { opacity: 1, transform: 'translate(620px, 40px) scale(1.2)', offset: 0.88 }, { opacity: 0, transform: 'translate(720px, 60px) scale(1.2)' }], t, { easing: 'linear' }), anda('olhos', [[0, 0], [-8, -3, 0.12], [-7, -6, 0.3], [0, -8, 0.5], [8, -5, 0.75], [8, 0, 0.9], [0, 0]], t), gira('cabeca', [0, -5, -2, 4, 5, 0], t), anda('sobrancelhas', [[0, 0], [0, -9, 0.15], [0, -9, 0.85], [0, 0]], t)]); },
  // A vela apaga, solta fumaça e acende de novo.
  vela: () => { const t = 3000; return Promise.all([mover('fogo', [{ opacity: 1 }, { opacity: 0, offset: 0.06 }, { opacity: 0, offset: 0.72 }, { opacity: 1, offset: 0.78 }, { opacity: 1 }], t, { easing: 'linear' }), mover('fumaca', [{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 0.9, transform: 'none', offset: 0.15 }, { opacity: 0, transform: 'translateY(-34px)', offset: 0.6 }, { opacity: 0 }], t), anda('olhos', [[0, 0], [-9, 5, 0.15], [-9, 5, 0.82], [0, 0]], t), gira('cabeca', [0, -5, -5, -5, 0], t), anda('sobrancelhas', [[0, 0], [0, -10, 0.12], [0, -4, 0.7], [0, 0]], t)]); },
  // Levanta, vira de costas, some dentro do baú que estava atrás dele e volta com um osso.
  procurar: () => {
    const t = 11000, cena = roteiro(t);
    const nada = 'none', fino = 'translateY(-64px) scale(.05, 1)', alto = 'translateY(-74px)', dobra = 'translateY(0) scale(1.06, .62)';
    const joga = (i, lado, inicio) => mover(`coisa${i}`, [0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => ({ opacity: k === 1 ? 0 : 1, transform: `translate(${390 + lado * 235 * k}px, ${340 - 1180 * k * (0.86 - k)}px) rotate(${lado * 420 * k}deg)` })), 1300, { delay: inicio, easing: 'linear' });
    return Promise.all([
      cena('olhos', [0, nada], [200, 'translate(-8px, 5px)'], [500, 'translate(-8px, 5px)'], [650, 'translate(8px, 5px)'], [900, 'translate(8px, 5px)'], [1100, nada], [t, nada]),
      cena('sobrancelhas', [0, nada], [200, 'translateY(-9px)'], [1000, 'translateY(-9px)'], [1100, nada], [t, nada]),
      cena('frente', [0, nada, 1], [950, nada, 1], [1080, 'scale(1.05, .9)', 1], [1300, alto, 1], [1430, fino, 1], [1431, fino, 0], [8399, fino, 0], [8400, fino, 1], [8530, alto, 1], [8720, 'scale(1.06, .9)', 1], [8860, nada, 1], [t, nada, 1]),
      cena('bau', [0, 'scale(.85)', 0], [1080, 'scale(.85)', 0], [1081, 'scale(.85)', 1], [1750, 'scale(1.32)', 1], [8250, 'scale(1.32)', 1], [8700, 'scale(.85)', 1], [8701, 'scale(.85)', 0], [t, 'scale(.85)', 0]),
      cena('tampa', [0, nada], [2250, nada], [2550, 'scaleY(2.3)'], [7900, 'scaleY(2.3)'], [8100, nada], [t, nada]),
      cena('costas', [0, fino, 0], [1430, fino, 0], [1431, fino, 1], [1560, alto, 1], [1750, 'scale(1.05, .92)', 1], [1880, nada, 1], [2550, nada, 1], [2800, dobra, 1], [2801, dobra, 0], [7699, dobra, 0], [7700, dobra, 1], [7900, nada, 1], [8080, 'scale(1.05, .92)', 1], [8270, alto, 1], [8400, fino, 1], [8401, fino, 0], [t, fino, 0]),
      cena('nuca', [0, nada], [1900, nada], [2050, 'rotate(-7deg)'], [2200, 'rotate(-7deg)'], [2400, 'rotate(7deg)'], [2550, nada], [t, nada]),
      cena('bumbum', [0, dobra, 0], [2800, dobra, 0], [2801, dobra, 1], [3000, nada, 1], [3300, 'rotate(-4deg)', 1], [3600, 'rotate(4deg)', 1], [3900, 'rotate(-4deg)', 1], [4200, 'scale(1.04, .94)', 1], [4450, 'translateY(-52px) rotate(5deg)', 1], [4900, 'translateY(-44px) rotate(-6deg)', 1], [5350, 'translateY(-56px) rotate(6deg)', 1], [5800, 'translateY(-44px) rotate(-6deg)', 1], [6250, 'translateY(-54px) rotate(3deg)', 1], [6700, 'scale(1.05, .92)', 1], [6900, nada, 1], [7500, nada, 1], [7700, dobra, 1], [7701, dobra, 0], [t, dobra, 0]),
      ...['E', 'D'].map((l, i) => gira(`perna${l}`, [0, 16, -14, 16, -14, 16, -14, 0].map((a) => (i ? -a : a)), 2300, { delay: 4400 + i * 90 })),
      joga(0, -1, 3300), joga(1, 1, 4300), joga(2, -1, 5000), joga(3, 1, 5700),
      cena('osso', [0, 'scale(.6)', 0], [8399, 'scale(.6)', 0], [8400, nada, 1], [10600, nada, 1], [10800, 'scale(.3)', 0], [t, 'scale(.3)', 0]),
      cena('felizes', [0, nada, 0], [8850, nada, 0], [8930, nada, 1], [10650, nada, 1], [10750, nada, 0], [t, nada, 0]),
      gira('rabo', [-24, 24], 280, { delay: 2800, iterations: 18, direction: 'alternate' }), coracoes(8900), orelhas([0, 12, 0, 12, 0], 1200, { delay: 8900 }), anda('cabeca', [[0, 0], [0, -7], [0, 3], [0, -7], [0, 0]], 1200, { delay: 8900 }),
    ]);
  },
  // Fecha a capa, vira um morcego, dá uma volta, se pendura na lua e volta tonto de tanto rodar.
  virar: () => {
    const t = 11400, cena = roteiro(t), nada = 'none', fino = 'translateY(-34px) scale(.06, 1.04)', largo = 'translateY(-34px) scale(1, 1.04)', fechada = 'scale(.02, 1)';
    const em = (x, y, graus = 0, k = 1) => `translate(${x}px, ${y}px) rotate(${graus}deg) scale(${k})`;
    const bate = (l, s, ...m) => cena(`asa${l}`, ...m.map(([ms, graus, k = 1]) => [ms, `rotate(${s * graus}deg) scaleX(${k})`]));
    const voo = (de, ate) => Array.from({ length: Math.floor((ate - de) / 130) }, (_, i) => [de + i * 130, i % 2 ? -24 : 26]);
    const asas = (l, s, aceno) => bate(l, s, [0, 0], ...voo(3300, 5400), [5450, 0], [5700, 0, 0.42], ...aceno, [7200, 0, 0.42], ...voo(7300, 8200), [t, 0]);
    const estrela = (i) => mover(`volta${i}`, Array.from({ length: 13 }, (_, k) => { const a = (i / 3 + k / 12) * 2 * Math.PI; return { opacity: 1, transform: `translate(${390 + Math.cos(a) * 150}px, ${46 + Math.sin(a) * 26}px) scale(${0.85 + Math.sin(a) * 0.25})` }; }), 850, { delay: 8850, iterations: 2, easing: 'linear' });
    return Promise.all([
      // Primeiro ele fala, olhando para os lados; a capa só fecha depois, para não esconder a boca nem atropelar a leitura.
      cena('olhos', [0, nada], [200, 'translate(-8px, 2px)'], [700, 'translate(-8px, 2px)'], [900, 'translate(8px, 2px)'], [1400, 'translate(8px, 2px)'], [1600, nada], [t, nada]),
      cena('sobrancelhas', [0, nada], [1900, nada], [2020, 'translateY(-11px)'], [2140, nada], [2260, 'translateY(-11px)'], [2400, nada], [10500, nada], [10650, 'translateY(-9px)'], [11100, 'translateY(-9px)'], [t, nada]),
      cena('capa', [0, nada, 0], [1499, nada, 0], [1500, nada, 1], [3161, nada, 1], [3162, nada, 0], [t, nada, 0]),
      ...['abaE', 'abaD'].map((n) => cena(n, [0, fechada], [1500, fechada], [1780, 'scale(1.05, 1)'], [1900, nada], [t, nada])),
      cena('frente', [0, nada, 1], [2450, nada, 1], [2600, 'scale(1.06, .88)', 1], [2760, fino, 1], [2870, largo, 1], [2980, fino, 1], [3080, largo, 1], [3160, fino, 1], [3161, fino, 0], [8299, fino, 0], [8300, fino, 1], [8400, largo, 1], [8510, fino, 1], [8620, largo, 1], [8760, 'scale(1.08, .88)', 1], [8900, nada, 1], [t, nada, 1]),
      cena('caido', [0, 'translateY(-90px)', 0], [3200, 'translateY(-90px)', 0], [3201, 'translateY(-90px) rotate(-6deg)', 1], [3450, nada, 1], [3550, 'translateY(-14px) rotate(2deg)', 1], [3660, nada, 1], [8300, nada, 1], [8301, nada, 0], [t, nada, 0]),
      cena('vampiro', [0, em(390, 310, 0, 0.3), 0], [3160, em(390, 310, 0, 0.3), 0], [3161, em(390, 310, 0, 0.3), 1], [3600, em(400, 190, 0, 1.05), 1], [4100, em(480, 110, 14), 1], [4550, em(420, 70, -10), 1], [4950, em(320, 150, -16), 1], [5200, em(272, 175, -30), 1], [5500, em(258, 112, -180), 1], [5750, em(258, 112, -172), 1], [6100, em(258, 112, -186), 1], [6500, em(258, 112, -175), 1], [6900, em(258, 112, -184), 1], [7220, em(258, 112, -180), 1], [7500, em(290, 215, -350), 1], [7800, em(370, 190, -360, 1.05), 1], [8250, em(390, 310, -360, 0.35), 1], [8251, em(390, 310, -360, 0.35), 0], [t, em(390, 310), 0]),
      asas('E', 1, []), asas('D', -1, [[5950, 0, 0.42], [6100, 10], [6250, -18], [6400, 14], [6550, -18], [6700, 14], [6900, 0, 0.42]]),
      cena('alegre', [0, nada, 0], [5800, nada, 0], [5860, nada, 1], [7100, nada, 1], [7160, nada, 0], [t, nada, 0]),
      // De cabeça para baixo, as orelhas caem para o outro lado.
      ...[['pontaE', 1], ['pontaD', -1]].map(([n, s]) => cena(n, [0, nada], ...[[3600, -12], [4100, 14], [4550, -8], [5200, 10], [5500, 60], [5680, 128], [5850, 104], [6000, 116], [7220, 116], [7500, 20], [7650, -14], [7850, 0], [t, 0]].map(([ms, a]) => [ms, `rotate(${s * a}deg)`]))),
      mover('lua', [0, -4, 3, -2, 1, 0].map((a) => ({ transform: `rotate(${a}deg)` })), 1500, { delay: 5450, composite: 'add' }),
      puf(2830), puf(8050),
      cena('tonto', [0, nada, 0], [8299, nada, 0], [8300, nada, 1], [10550, nada, 1], [10600, nada, 0], [t, nada, 0]),
      ...['giroE', 'giroD'].map((n) => gira(n, [0, 360], 750, { delay: 8300, iterations: 3, easing: 'linear' })), estrela(0), estrela(1), estrela(2),
      cena('cabeca', [0, nada], [8900, nada], [9200, 'translate(-7px, 3px) rotate(-7deg)'], [9600, 'translate(7px, 3px) rotate(7deg)'], [10000, 'translate(-5px, 2px) rotate(-5deg)'], [10350, 'translateY(4px) rotate(3deg)'], [10450, 'rotate(-7deg)'], [10550, 'rotate(7deg)'], [10650, 'rotate(-6deg)'], [10750, 'rotate(5deg)'], [10900, nada], [t, nada]),
      orelhas([0, 14, -5, 10, 0], 700, { delay: 10450 }), orelhas([0, 24, -6, 0], 600, { delay: 8600 }),
    ]);
  },
  pular: () => Promise.all([mover('tudo', [{ transform: 'none' }, { transform: 'scale(1.05, .92)', offset: 0.18 }, { transform: 'translateY(-46px) scale(.97, 1.04)', offset: 0.5 }, { transform: 'scale(1.06, .93)', offset: 0.8 }, { transform: 'none' }], 700), orelhas([0, -4, 26, -6, 0], 800), gira('peE', [0, 0, -14, 0], 700), gira('peD', [0, 0, 14, 0], 700)]),
};
const NOMES = Object.keys(ATOS).filter((n) => n !== 'pular');
// Combinam com qualquer fala. Os outros contam uma história (o baú, a vela, virar morcego) e só aparecem com a fala deles.
const DISCRETOS = ['curioso', 'orelhas', 'olhar', 'ler', 'pes'];
// O gesto das falas sobre as leituras; as outras já dizem qual é o delas.
const COMBINA = [[/penso em|orgulho|é sua|alcançou|petisco/, 'rir'], [/esperando|espera/, 'cochilar'], [/Falta/, 'ler'], [/charme/, 'olhar'], [/\?/, 'curioso']];
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const vivo = () => document.querySelector(':is(.companhia, .castelo) .vivo');
async function agir(nome, comFala = false) {
  raiz = vivo();
  if (!raiz || calmo.matches) return;
  const minha = ++vez; ocupado = true; daFala = comFala;
  raiz.getAnimations({ subtree: true }).forEach((a) => { if (!a.animationName) a.cancel(); });
  parte('folha')?.querySelectorAll('animate').forEach((a) => a.endElement());
  await ATOS[nome](); if (minha === vez) ocupado = false;
}
export async function dizer(fala, toque) {
  const ato = gestoDe.get(fala) || COMBINA.find(([r]) => r.test(fala))?.[1] || 'olhar';
  encenada = [vivo(), fala];
  if (toque) await agir('pular', true);
  await Promise.all([agir(ato, true), ato === 'rir' || calmo.matches || !raiz ? null : falar(Math.min(1800, 500 + fala.length * 16))]);
}
/** Um gesto escolhido por quem chama, como os da leitura no castelo. */
export const fazer = (nome) => agir(nome);
// Parado, ele faz uma coisa diferente a cada poucos segundos, sem repetir até passar por todas.
export const emAto = () => ocupado && raiz?.isConnected;
/** A cena da fala que está no balão ainda não acabou. A do baú e a do morcego levam 11 segundos; as outras, de 2 a 5. */
export const encenando = () => emAto() && daFala;
const aVista = () => { const v = vivo(), r = v?.getBoundingClientRect(); return !!v && !document.hidden && !v.closest('[inert]') && r.bottom >= 0 && r.top <= innerHeight; };
/** A fala apareceu sem a cena dela: ao abrir a página ou quando a tela foi redesenhada com outra. */
export const faltaEncenar = (fala) => aVista() && (encenada[0] !== vivo() || encenada[1] !== fala);
/** Redesenhar a tela troca o desenho por um novo, parado: com a mesma fala, o que estava em cena volta e continua. */
export function continuar(velho) {
  const novo = vivo(); if (!velho || !novo) return;
  for (const a of ['role', 'aria-label', 'aria-hidden']) if (novo.hasAttribute(a)) velho.setAttribute(a, novo.getAttribute(a)); else velho.removeAttribute(a);
  novo.replaceWith(velho);
}
let fila = [], proximo = Date.now() + 2500;
export function vidaPropria(todos) {
  if (emAto() || document.hidden) { proximo = Math.max(proximo, Date.now() + 2500); return; }
  if (Date.now() < proximo) return;
  if (!aVista()) return;
  if (!fila.length) fila = [...(todos ? NOMES : DISCRETOS)].sort(() => Math.random() - 0.5);
  agir(fila.pop()); proximo = Date.now() + 2500;
}
