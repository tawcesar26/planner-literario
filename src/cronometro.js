// O relógio da leitura. Ele conta pela hora em que começou, não por batidas: a tela pode apagar, o site fechar ou a aba dormir, e o tempo continua certo.
const GUARDADO = 'bookie-leitura';
// livro: id; de: página em que a leitura começou; inicio: a hora do começo; soma: milissegundos antes da última pausa; desde: quando voltou a contar, ou 0 em pausa.
let atual = null;
const lembrar = () => { try { const v = JSON.parse(localStorage.getItem(GUARDADO)); atual = v?.livro && v.soma >= 0 && v.inicio > 0 ? v : null; } catch { atual = null; } };
lembrar();
// Com o Bookie aberto em duas abas, as duas mostram o mesmo relógio.
addEventListener('storage', (e) => { if (e.key === GUARDADO) lembrar(); });
const guardar = () => { try { if (atual) localStorage.setItem(GUARDADO, JSON.stringify(atual)); else localStorage.removeItem(GUARDADO); } catch { /* sem espaço: vale só até fechar */ } };
export const emLeitura = () => atual;
export const contando = () => !!atual?.desde;
export const lidoMs = () => (atual ? atual.soma + (atual.desde ? Math.max(0, Date.now() - atual.desde) : 0) : 0);
export function comecar(livro, de) { atual = { livro, de, soma: 0, desde: Date.now(), inicio: Date.now() }; guardar(); }
export function pausar() { if (contando()) { atual.soma = lidoMs(); atual.desde = 0; guardar(); } }
export function retomar() { if (atual && !atual.desde) { atual.desde = Date.now(); guardar(); } }
/** Desfaz o encerrar: a leitura volta, em pausa. */
export function voltarAo(antes) { atual = antes; guardar(); }
export function encerrar() { const fim = atual; atual = null; guardar(); return fim; }
export const noRelogio = (ms) => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), d = (n) => String(n).padStart(2, '0'); return `${h ? `${h}:` : ''}${h ? d(Math.floor(s / 60) % 60) : Math.floor(s / 60)}:${d(s % 60)}`; };
export const duracao = (min) => { const h = Math.floor(min / 60), m = Math.round(min % 60); return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`; };
