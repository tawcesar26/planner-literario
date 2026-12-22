// Um arquivo só de capas: acha cada capa pelo título e autor do livro que já está na estante. Nada além da capa muda.
import { semAcento } from '../util.js';

const limpo = (t) => semAcento(String(t || '')).replace(/[^a-z0-9]+/g, ' ').trim();
// O Skoob põe a série e o formato entre parênteses ou colchetes: "Inferno (Robert Langdon #4)", "Vilão iniciante [ebook]".
const semSerie = (t) => limpo(String(t || '').replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')) || limpo(t);
const autores = (t) => new Set(limpo(t).split(' ').filter((x) => x.length > 2));
const mesmoAutor = (a, b) => { const x = autores(a), y = autores(b); const [menor, maior] = x.size < y.size ? [x, y] : [y, x]; return [...menor].every((n) => maior.has(n)); };
const contem = (a, b) => ` ${a} `.includes(` ${b} `);

/** Para cada livro: a capa e se o título é o mesmo (certa) ou só parecido. */
export function casarCapas(livros, capas) {
  const prontas = capas.filter((c) => /^https:\/\/./.test(c?.capa) && c.capa.length <= 1000 && limpo(c.titulo)).map((c) => ({ ...c, inteiro: limpo(c.titulo), curto: semSerie(c.titulo) }));
  const certas = [], parecidas = [], sem = [];
  for (const l of livros) {
    const inteiro = limpo(l.titulo), curto = semSerie(l.titulo), doAutor = prontas.filter((c) => mesmoAutor(c.autor, l.autor));
    // Edições repetidas: vale a que foi lida no mesmo dia; se não houver, a primeira.
    const melhor = (ls) => ls.find((c) => l.termino && c.termino === l.termino) || ls[0];
    const iguais = doAutor.filter((c) => c.inteiro === inteiro), igual = melhor(iguais.length ? iguais : doAutor.filter((c) => c.curto === curto));
    if (igual) { certas.push({ livro: l, capa: igual.capa, nome: igual.titulo }); continue; }
    const quase = melhor(doAutor.filter((c) => autores(l.autor).size && (contem(c.inteiro, curto) || contem(inteiro, c.curto)))), outroAutor = !quase && melhor(prontas.filter((c) => c.curto === curto));
    if (quase || outroAutor) parecidas.push({ livro: l, capa: (quase || outroAutor).capa, nome: `${(quase || outroAutor).titulo}, de ${(quase || outroAutor).autor}`, marcada: !!quase }); else sem.push(l);
  }
  return { certas, parecidas, sem };
}
