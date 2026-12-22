// Personalizar: página inicial, mascote e citações, aparência, metas e listas, conta.
import { avisoCores, CANTOS, corAtual, CORES, CORES_MESES, FONTES, TEMAS } from '../aparencia.js';
import { modelos } from '../blocos.js';
import { anos, metaDe, passadosEmBranco, semMeta } from '../calculos.js';
import { Conta } from '../conta.js';
import { estado, ui } from '../dados/estado.js';
import { cabeca, segmentos, vazio } from '../pecas.js';
import { esc, MESES } from '../util.js';

export function personalizar() {
  const c = estado.config;
  const lista = (campo, titulo, novo) => `<div class="cartao"><h2>${titulo}</h2><div class="linha">${c[campo].map((g, i) => `<span class="etiqueta grande">${esc(g)}<button type="button" data-acao="remover" data-campo="${campo}" data-id="${i}" aria-label="Remover ${esc(g)}" ${c[campo].length === 1 ? 'disabled' : ''}>×</button></span>`).join('')}</div>
    <form class="somar" data-campo="${campo}"><input name="valor" aria-label="${novo}" placeholder="${novo}" autocomplete="off"><button class="botao claro">Adicionar</button></form></div>`;
  const SECOES = {
    inicio: ['Página inicial', () => `<section class="cartao"><h2>Escolha um modelo</h2>${modelos()}</section>
      <section class="cartao convite"><div><h2>Do seu jeito</h2><p class="suave">Mostre, oculte e mude a ordem dos blocos vendo o resultado na hora.</p></div><button class="botao" type="button" data-acao="irEditar">Editar página</button></section>`],
    mascote: ['Mascote e citações', () => `<section class="cartao"><h2>Mascote</h2><div class="mascotes" role="group" aria-label="Mascote">${c.mascotes.map(([n, src], i) => `<button type="button" data-acao="mascote" data-id="${i}" aria-pressed="${c.mascote === src}"><img src="${esc(src)}" alt=""><span>${esc(n)}</span></button>`).join('')}
        <label class="enviar"><b aria-hidden="true">+</b>Enviar imagem<input type="file" id="novo-mascote" accept="image/*" class="oculto"></label></div>
        <div class="campos uma depois"><label>Fala do mascote<input data-config="fala" value="${esc(c.fala)}" maxlength="90" placeholder="Em branco, ele comenta suas leituras"></label></div></section>
      <section class="cartao"><h2>Citações</h2><ul class="citacoes">${estado.citacoes.map((q, i) => `<li><div><p>${esc(q.texto)}</p><small>${esc(q.fonte)}</small></div><button class="fechar" type="button" data-acao="removerCitacao" data-id="${i}" aria-label="Remover citação ${i + 1}">×</button></li>`).join('') || `<li>${vazio('Nenhuma citação ainda.')}</li>`}</ul>
        <form class="nova-citacao campos"><label class="largo">Nova citação<textarea name="texto" rows="2" maxlength="400" required></textarea></label><label>Autor e livro<input name="fonte" autocomplete="off"></label><button class="botao claro">Adicionar citação</button></form></section>`],
    aparencia: ['Aparência', () => `<section class="cartao"><h2>Cores</h2><div class="temas" role="group" aria-label="Temas prontos">${Object.entries(TEMAS).map(([k, r]) => `<button type="button" data-acao="tema" data-id="${k}" data-tema="${k}" aria-pressed="${c.tema === k && !Object.keys(c.cores).length}"><i></i><span>${r}</span></button>`).join('')}</div>
        <div class="titulo-cores"><h3>Suas cores</h3>${Object.keys(c.cores).length ? `<button class="ligacao" type="button" data-acao="limparCores">Voltar às cores do tema ${TEMAS[c.tema]}</button>` : ''}</div>
        <p class="dica">Troque só as que quiser. Escolher um tema pronto substitui todas.</p>
        <div class="cores-livres">${Object.entries(CORES).map(([k, [n, onde]]) => `<label><input type="color" data-cor="${k}" value="${corAtual(k)}"><span>${n}<small>${onde}</small></span></label>`).join('')}</div>
        <p class="dica alerta-cores" id="aviso-cores" role="status">${avisoCores()}</p></section>
      <section class="cartao"><h2>Cores dos meses</h2>${segmentos('coresMeses', 'Conjunto de cores', Object.entries(CORES_MESES).map(([k, [n]]) => [k, n]), Object.keys(CORES_MESES).find((k) => String(CORES_MESES[k][1]) === String(c.coresMeses)))}
        <div class="cores-meses">${MESES.map((m, i) => `<label>${m}<input type="color" data-mes="${i}" value="${c.coresMeses[i] || getComputedStyle(document.documentElement).getPropertyValue('--cor').trim()}"></label>`).join('')}</div></section>
      <section class="dois"><div class="cartao"><h2>Letra dos títulos</h2>${segmentos('fonte', 'Letra dos títulos', Object.entries(FONTES), c.fonte)}</div>
        <div class="cartao"><h2>Cantos</h2>${segmentos('cantos', 'Cantos', Object.entries(CANTOS), c.cantos)}</div></section>`],
    planner: ['Metas e listas', () => `<section class="cartao"><h2>Metas por ano</h2><div class="campos metas-ano">${[...new Set([new Date().getFullYear() + 1, ...anos()])].sort((a, b) => b - a).map((a) => `<div class="meta-ano"><label>${a}<input type="number" data-meta="${a}" min="1" max="999" value="${c.metas[a] ?? ''}" placeholder="${metaDe(a) || ''}" ${semMeta(a) ? 'disabled' : ''}></label><label class="marcar"><input type="checkbox" data-semmeta="${a}" aria-label="${a} sem meta" ${semMeta(a) ? 'checked' : ''}>Sem meta</label></div>`).join('')}</div>
      <p class="dica depois">Um ano em branco usa a meta do ano anterior. Marque “Sem meta” nos anos que não tiveram uma.</p>${passadosEmBranco().length > 1 ? `<button class="ligacao" type="button" data-acao="semMetaPassados">Marcar “Sem meta” nos ${passadosEmBranco().length} anos passados em branco</button>` : ''}</section>
      <section class="dois">${lista('generos', 'Gêneros', 'Novo gênero')}${lista('formatos', 'Formatos', 'Novo formato')}</section>
      <section><div class="cartao"><h2>Nome do planner</h2><div class="campos uma"><label><input data-config="nome" aria-label="Nome do planner" value="${esc(c.nome)}" maxlength="40"></label></div><p class="dica depois">Aparece abaixo do seu nome, na página inicial.</p></div></section>`],
    planilha: ['Conta', () => Conta.secao()],
  };
  return `${cabeca('Personalizar', 'Deixe o planner com a sua cara')}
  <div class="abas" role="group" aria-label="Seções">${Object.entries(SECOES).map(([k, [nome]]) => `<button type="button" data-acao="secao" data-id="${k}" aria-pressed="${ui.secao === k}">${nome}</button>`).join('')}</div>
  ${SECOES[ui.secao][1]()}`;
}
