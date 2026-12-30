// Personalizar: página inicial, mascote e citações, aparência.
import { avisoCores, BASES_MESES, CANTOS, conjuntoMeses, corAtual, corMes, CORES, CORES_MESES, FONTES, TEMAS } from '../aparencia.js';
import { modelos } from '../blocos.js';
import { estado, NOME_DO_CACTO, ui } from '../dados/estado.js';
import { cabeca, segmentos, vazio } from '../pecas.js';
import { esc, MESES } from '../util.js';

// As opções do formulário de livro.
const lista = (campo, titulo, novo) => { const c = estado.config; return `<div class="cartao"><h2>${titulo}</h2><div class="linha">${c[campo].map((g, i) => `<span class="etiqueta grande">${esc(g)}<button type="button" data-acao="remover" data-campo="${campo}" data-id="${i}" aria-label="Remover ${esc(g)}" ${c[campo].length === 1 ? 'disabled' : ''}>×</button></span>`).join('')}</div>
    <form class="somar" data-campo="${campo}"><input name="valor" aria-label="${novo}" placeholder="${novo}" autocomplete="off"><button class="botao claro">Adicionar</button></form></div>`; };
export function personalizar() {
  const c = estado.config, proprias = conjuntoMeses() === 'proprias';
  const SECOES = {
    inicio: ['Página inicial', () => `<section class="cartao"><h2>Escolha um modelo</h2>${modelos()}</section>
      <section class="cartao convite"><div><h2>Do seu jeito</h2><p class="suave">Mostre, oculte e mude a ordem dos blocos vendo o resultado na hora.</p></div><button class="botao" type="button" data-acao="irEditar">Editar página</button></section>
      <section class="cartao"><h2>Nome do planner</h2><div class="campos uma"><label><input data-config="nome" aria-label="Nome do planner" value="${esc(c.nome)}" maxlength="40"></label></div><p class="dica depois">Aparece no bloco Seu nome, da página inicial.</p></section>`],
    mascote: ['Mascote e citações', () => `<section class="cartao"><h2>Mascote</h2><div class="mascotes" role="group" aria-label="Mascote">${c.mascotes.map(([n, src], i) => `<button type="button" data-acao="mascote" data-id="${i}" aria-pressed="${c.mascote === src}"><img src="${esc(src)}" alt=""><span>${esc(n)}</span></button>`).join('')}
        <label class="enviar"><b aria-hidden="true">+</b>Enviar imagem<input type="file" id="novo-mascote" accept="image/*" class="oculto"></label></div>
        <div class="campos uma depois"><label>Fala do mascote<input data-config="fala" value="${esc(c.fala)}" maxlength="90" placeholder="Em branco, ele comenta suas leituras"></label></div></section>
      <section class="cartao"><h2>Nome do cacto</h2><div class="campos uma"><label><input data-config="cacto" aria-label="Nome do cacto" value="${esc(c.cacto)}" maxlength="20" autocomplete="off"></label></div><p class="dica depois">Ele cresce com a sua meta, em Conquistas. Em branco, volta a se chamar ${NOME_DO_CACTO}.</p></section>
      <section class="cartao"><h2>Citações</h2><ul class="citacoes">${estado.citacoes.map((q, i) => `<li><div><p>${esc(q.texto)}</p><small>${esc(q.fonte)}</small></div><button class="fechar" type="button" data-acao="removerCitacao" data-id="${i}" aria-label="Remover citação ${i + 1}">×</button></li>`).join('') || `<li>${vazio('Nenhuma citação ainda.')}</li>`}</ul>
        <form class="nova-citacao campos"><label class="largo">Nova citação<textarea name="texto" rows="2" maxlength="400" required></textarea></label><label>Autor e livro<input name="fonte" autocomplete="off"></label><button class="botao claro">Adicionar citação</button></form></section>`],
    listas: ['Gêneros e formatos', () => `<section class="dois">${lista('generos', 'Gêneros', 'Novo gênero')}${lista('formatos', 'Formatos', 'Novo formato')}</section>`],
    aparencia: ['Aparência', () => `<section class="cartao"><h2>Cores</h2><div class="temas" role="group" aria-label="Temas prontos">${Object.entries(TEMAS).map(([k, r]) => `<button type="button" data-acao="tema" data-id="${k}" data-tema="${k}" aria-pressed="${c.tema === k && !Object.keys(c.cores).length}"><i></i><span>${r}</span></button>`).join('')}</div>
        <div class="titulo-cores"><h3>Suas cores</h3>${Object.keys(c.cores).length ? `<button class="ligacao" type="button" data-acao="limparCores">Voltar às cores do tema ${TEMAS[c.tema]}</button>` : ''}</div>
        <p class="dica">Troque só as que quiser. Escolher um tema pronto substitui todas.</p>
        <div class="cores-livres">${Object.entries(CORES).map(([k, [n, onde]]) => `<label><input type="color" data-cor="${k}" value="${corAtual(k)}"><span>${n}<small>${onde}</small></span></label>`).join('')}</div>
        <p class="dica alerta-cores" id="aviso-cores" role="status">${avisoCores()}</p></section>
      <section class="cartao"><h2>Cores dos meses</h2><div class="conjuntos">${segmentos('coresMeses', 'Conjunto de cores', [...Object.entries(CORES_MESES).map(([k, [n]]) => [k, n]), ['proprias', 'Personalizadas']], conjuntoMeses())}</div>
        ${proprias ? `<div class="bases" role="group" aria-label="Começar a partir de"><span>Começar a partir de</span><div>${BASES_MESES.map((k) => `<button class="botao claro" type="button" data-acao="baseMeses" data-id="${k}"><i aria-hidden="true">${CORES_MESES[k][1].slice(0, 4).map((x) => `<b style="background:${x}"></b>`).join('')}</i>${CORES_MESES[k][0]}</button>`).join('')}</div></div>` : ''}
        <p class="dica">${proprias ? 'Escolher uma base troca os 12 meses. Depois, toque em um mês para mudar só a cor dele.' : 'Este conjunto é fixo. Para escolher suas cores, use Personalizadas.'}</p>
        <div class="cores-meses">${MESES.map((m, i) => (proprias ? `<label>${m}<input type="color" data-mes="${i}" value="${c.coresMeses[i] || corAtual('cor')}"></label>` : `<div>${m}<i style="${corMes(i)}"></i></div>`)).join('')}</div></section>
      <section class="dois"><div class="cartao"><h2>Letra dos títulos</h2>${segmentos('fonte', 'Letra dos títulos', Object.entries(FONTES), c.fonte)}</div>
        <div class="cartao"><h2>Cantos</h2>${segmentos('cantos', 'Cantos', Object.entries(CANTOS), c.cantos)}</div></section>`],
  };
  return `${cabeca('Personalizar', 'Deixe o planner com a sua cara. Cada mudança é salva na hora.')}
  <div class="abas" role="group" aria-label="Seções">${Object.entries(SECOES).map(([k, [nome]]) => `<button type="button" data-acao="secao" data-id="${k}" aria-pressed="${ui.secao === k}">${nome}</button>`).join('')}</div>
  ${SECOES[ui.secao][1]()}`;
}
