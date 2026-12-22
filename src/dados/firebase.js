// Conexão com o Firebase. Com VITE_EMULADOR, usa o emulador deste computador e nunca o projeto real.
import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { FIREBASE } from './configuracao.js';

const EMULADOR = import.meta.env.VITE_EMULADOR;
const app = initializeApp(EMULADOR ? { ...FIREBASE, projectId: 'demo-bookie' } : FIREBASE);
export const auth = getAuth(app);
auth.languageCode = 'pt-BR';
// Os livros não ficam copiados no aparelho: sem internet, o site não abre.
export const db = getFirestore(app);
if (EMULADOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
  // Entra sem a janela do Google, para os testes automáticos. O emulador aceita qualquer e-mail; o projeto real, não.
  window.entrarNoEmulador = (email, email_verified = true) => signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({ sub: email, email, email_verified })));
}
