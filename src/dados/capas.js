// Capas enviadas pela pessoa: ficam fora do livro e só são buscadas quando aparecem na tela.
// Cada imagem tem um id próprio e nunca muda; trocar a capa cria outra. Por isso, cada uma é buscada uma vez por visita.
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase.js';
import { capa } from '../pecas.js';

const MARCA = 'enviada:', prontas = new Map(), buscas = new Map();
export const idDaCapa = (c) => (c?.startsWith(MARCA) ? c.slice(MARCA.length) : '');
export const capaEnviada = (id) => MARCA + id;
export const guardarCapa = (id, imagem) => prontas.set(id, imagem);
/** Endereço para mostrar agora; vazio se não há capa ou se ela ainda não chegou. */
export const enderecoDaCapa = (c) => (idDaCapa(c) ? prontas.get(idDaCapa(c)) || '' : c || '');
export const refDaCapa = (id) => doc(db, 'usuarios', auth.currentUser.uid, 'capas', id);

function buscar(id) {
  if (!buscas.has(id)) {
    buscas.set(id, getDoc(refDaCapa(id)).then((d) => { if (d.exists()) guardarCapa(id, d.data().imagem); }).catch(() => buscas.delete(id)));
  }
  return buscas.get(id);
}
/** Busca uma imagem enviada e devolve o endereço dela, ou vazio se não der. */
export const buscarImagem = (c) => buscar(idDaCapa(c)).then(() => enderecoDaCapa(c));
const aVista = new IntersectionObserver((itens) => itens.filter((i) => i.isIntersecting).forEach(async ({ target }) => {
  aVista.unobserve(target);
  const c = capaEnviada(target.dataset.capa);
  await buscar(target.dataset.capa);
  if (enderecoDaCapa(c) && target.isConnected) target.outerHTML = capa({ capa: c, titulo: target.dataset.titulo });
}), { rootMargin: '200px' });
new MutationObserver(() => document.querySelectorAll('[data-capa]:not([data-vigiada])').forEach((e) => { e.dataset.vigiada = ''; aVista.observe(e); })).observe(document.body, { childList: true, subtree: true });
