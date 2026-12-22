// Administração. As telas de acessos e números chegam na etapa 5 de PLANO-FIREBASE.md.
import { Banco } from '../dados/banco.js';
import { cabeca } from '../pecas.js';
import { esc } from '../util.js';

export function admin() {
  const c = Banco.conta();
  return `${cabeca('Administração', esc(c.email), c.temPlanner ? '' : '<button class="botao claro" type="button" data-acao="conta" data-faz="sair">Sair</button>')}
    <section class="cartao"><h2>Em construção</h2><p class="suave">Liberar pessoas e ver os números chegam na próxima etapa.</p></section>
    ${c.temPlanner ? '' : '<section class="cartao convite"><div><h2>Seu planner</h2><p class="suave">Quem administra também pode registrar os próprios livros.</p></div><button class="botao" type="button" data-acao="conta" data-faz="ativarPlanner">Ativar meu planner</button></section>'}`;
}
