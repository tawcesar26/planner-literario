// Quem pode entrar e os números de cada um, para a administração. As regras só deixam o administrador ler e gravar isto.
import { collection, doc, onSnapshot, serverTimestamp, updateDoc, writeBatch } from 'firebase/firestore';
import { redesenhar } from '../navegacao.js';
import { db } from './firebase.js';

export const REVISAR = { autor: 'Sem autor', nota: 'Concluídos sem nota', repetido: 'Mesmo livro e mesma data de início', futuro: 'Com data no futuro', parado: 'Em leitura há mais de 60 dias', genero: 'Sem gênero', formato: 'Sem formato' };

export const Pessoas = (() => {
  let recebido = {}, parar = [], erro = false;
  const acesso = (email) => doc(db, 'acessos', email), resumo = (email) => doc(db, 'resumos', email);
  // Quem grava o resumo é o navegador do próprio leitor: aqui só passam números, nunca texto.
  const inteiro = (n) => (Number.isSafeInteger(n) && n > 0 ? n : 0);
  const limpar = (r) => ({
    livros: inteiro(r.livros), lendo: inteiro(r.lendo), media: Number(r.media) || 0, visto: r.ultimoAcesso?.toMillis() || 0,
    porAno: Object.fromEntries(Object.entries(r.porAno).filter(([a]) => /^\d{4}$/.test(a)).map(([a, n]) => [a, inteiro(n)])),
    revisar: Object.fromEntries(Object.keys(REVISAR).map((k) => [k, inteiro(r.revisar[k])])),
  });
  function ouvir() {
    if (parar.length) return;
    erro = false;
    parar = ['acessos', 'resumos'].map((c) => onSnapshot(collection(db, c), (s) => {
      recebido[c] = new Map(s.docs.map((d) => [d.id, d.data({ serverTimestamps: 'estimate' })])); redesenhar();
    }, (e) => { console.error(e); desligar(); erro = true; redesenhar(); }));
  }
  function desligar() { parar.forEach((f) => f()); parar = []; recebido = {}; }
  const lista = () => (recebido.acessos && recebido.resumos ? [...recebido.acessos].map(([email, a]) => ({ ...a, email, numeros: recebido.resumos.has(email) ? limpar(recebido.resumos.get(email)) : null })).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')) : null);
  return {
    ouvir, lista, falhou: () => erro, tentar: () => { desligar(); ouvir(); },
    criar: (email, nome, papel) => writeBatch(db).set(acesso(email), { nome, papel, temPlanner: papel === 'leitor', situacao: 'ativo', criadoEm: serverTimestamp() }).commit(),
    mudar: (email, dados) => updateDoc(acesso(email), dados),
    // Os livros ficam: nem o administrador consegue apagá-los pelo site.
    excluir: (email) => writeBatch(db).delete(acesso(email)).delete(resumo(email)).commit(),
  };
})();
