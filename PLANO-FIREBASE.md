# Bookie no Firebase: plano da migração

Troca a planilha e o Apps Script por um banco de dados (Firestore), com entrada pela conta Google. As telas e o visual continuam os mesmos. O `PLANO.md` descreve a versão atual, que fica no ar até a etapa 7.

## Decisões

| Assunto | Decisão | Situação |
|---|---|---|
| Plano do Firebase | Spark, gratuito, sem cartão | Decidido |
| Entrada | Conta Google | Decidido |
| Quem pode entrar | Só e-mails liberados pelo administrador | Proposto |
| Tamanho | 3 pessoas. A base atual usa cerca de 10% do limite gratuito de leituras | Decidido |
| Contas | Um e-mail Google por pessoa. A Emilia é leitora; quem administra é outra pessoa, com o próprio e-mail | Decidido |
| Planner do administrador | Opcional: a conta abre na Administração e pode ativar um planner próprio quando quiser | Proposto |
| Região do banco | São Paulo (`southamerica-east1`); não dá para mudar depois | Proposto |
| Endereço | `planner-literario-ee59e.web.app`; dá para criar outro mais curto no mesmo projeto, também de graça | Decidido, por enquanto |
| Uso sem internet | Não é necessário. Os livros não ficam copiados no aparelho | Decidido |
| Montagem do site | Vite, com JavaScript puro em módulos | Proposto |

## Serviços

| Serviço | Uso | Limite gratuito |
|---|---|---|
| Authentication | Entrada com Google | 3 mil usuários ativos por dia |
| Firestore | Todos os dados | 1 GiB; por dia, 50 mil leituras, 20 mil gravações e 20 mil exclusões; 10 GiB de saída por mês |
| Hosting | O site | 10 GB guardados, cerca de 10 GB de tráfego por mês |

Storage e Functions exigem o plano pago e ficam de fora. Por isso, as capas enviadas ficam no Firestore, reduzidas como hoje (até 40 mil caracteres), e não existe código no servidor: quem protege os dados são as regras do Firestore.

Limites conferidos por busca em 22/12/2026. Confirmar em https://firebase.google.com/pricing ao criar o projeto.

## Entrada e permissões

1. O administrador cadastra o nome e o e-mail Google da pessoa.
2. A pessoa abre o site e toca em **Entrar com Google**.
3. Se o e-mail está liberado, o planner abre. Se não, o site mostra qual e-mail foi usado, para ela pedir a liberação.

Deixam de existir: senhas, links de convite, bloqueio por tentativas e a chave antiga.

- **Suspender:** muda a situação do e-mail, e as regras passam a recusar os pedidos.
- **Excluir:** tira o e-mail da lista. Os livros ficam guardados até alguém apagar pelo painel do Firebase e voltam se o mesmo e-mail for liberado de novo.
- **Primeiro administrador:** cadastrado à mão, uma vez, no painel do Firebase. Nenhum e-mail vai para o repositório, que é público.
- A janela do Google abre como pop-up. O redirecionamento falha em navegadores que bloqueiam dados de terceiros.

## Banco de dados

| Caminho | Conteúdo | Quem lê | Quem grava |
|---|---|---|---|
| `acessos/{email}` | nome, papel (leitor ou administrador), tem planner, situação, criado em | A própria pessoa e o administrador | Administrador |
| `usuarios/{uid}/livros/{id}` | título, autor, início, término, gênero, formato, nota, favorito, link da capa, atualizado em, excluído em | Só a própria pessoa | Só a própria pessoa |
| `usuarios/{uid}/capas/{id da imagem}` | imagem enviada | Só a própria pessoa | Só a própria pessoa |
| `usuarios/{uid}/ajustes/{parte}` | `aparencia`, `metas`, `listas` (gêneros e formatos), `citacoes`, `minhasListas` (listas de livros, com os ids na ordem) e um `tempos2027` por ano (o que o cronômetro da Leitura marcou) | Só a própria pessoa | Só a própria pessoa |
| `resumos/{email}` | total de livros, concluídos por ano, itens a revisar, último acesso | A própria pessoa e o administrador | Só a própria pessoa |

- O resumo é gravado pelo navegador de cada pessoa, ao abrir o site e quando os livros mudam. São só contagens, e a administração descarta o que não for número.
- O `{email}` é sempre em minúsculas; o `{uid}` é o identificador que o Google dá a cada conta.
- Em `capa`, o livro guarda vazio, um link `https://` ou `enviada:` com o id da imagem em `capas`. Uma imagem nunca muda: trocar a capa cria outra e apaga a antiga.
- A capa e a foto do quadro Perfil também ficam em `capas`. O id delas e a frase vão em `cores.perfil`, dentro de `ajustes/aparencia`: as regras já aceitam. O nome do cacto de Conquistas fica ao lado, em `cores.cacto`, só quando não é o de sempre. As imagens trocadas são apagadas na edição seguinte, em outra visita, para o Desfazer funcionar.
- O Firestore não aceita lista dentro de lista: em `aparencia`, `home` passa de `["pessoa", "inteira"]` para `{ bloco: "pessoa", largura: "inteira" }`.
- As datas continuam como texto `AAAA-MM-DD`, para o fuso horário não mudar o dia.
- As capas ficam fora do livro: a lista abre leve, e a imagem só é buscada quando aparece na tela.
- Livro excluído recebe a data em `excluído em` e pode ser recuperado por uma lixeira no site.
- Separar os ajustes em quatro partes evita que um aparelho desfaça o que outro mudou.
- As regras também conferem os dados: título preenchido, datas válidas com ano de 4 dígitos, término depois do início, nota de 0 a 5 e tamanho da capa.

**Privacidade:** pelo site, o administrador não vê os livros dos outros. Quem é dono do projeto no Firebase vê tudo pelo painel, como hoje acontece com o dono da planilha.

**Consumo:** abrir o site do zero com 331 livros gasta cerca de 331 leituras, mais as capas que aparecerem. Com 50 mil leituras por dia, cabem cerca de 150 aberturas.

## O que muda no código

| Hoje | Depois |
|---|---|
| `planilha/Codigo.gs` | `firestore.rules` e os testes das regras |
| `js/planilha.js`: fila, cópia e sincronização próprias | `src/dados/`: Firestore, que já guarda uma cópia e envia quando a conexão volta |
| `js/conta.js`: senha e convites | `src/conta.js`: entrada com Google |
| `js/admin.js` | `src/telas/admin.js`: acessos e resumos |
| `js/app.js`, 614 linhas | `src/telas/`, `src/blocos.js`, `src/formulario.js`, `src/acoes.js` e outros módulos menores |
| `js/busca.js`, `css/`, `img/` | Quase sem mudança |
| `?v=11` mudado à mão | O Vite troca o nome dos arquivos a cada versão |

Regras que continuam: tudo é gravado na hora, com Desfazer no aviso.

**O que se perde:** a cópia de segurança automática (vira **Exportar meus dados**), o histórico detalhado de atividade (fica o último acesso) e a edição direta na planilha.

## Etapas

Cada etapa termina com algo que dá para conferir.

1. **Projeto no Firebase** (pronta): criado, com o banco e a entrada com Google respondendo. Configuração em `src/dados/configuracao.js`. O site de teste é publicado com `npm run publicar`.
   *Pronto quando:* o site de teste abre no endereço novo.
2. **Banco e regras** (pronta e publicada no projeto): `firestore.rules`, `firestore.indexes.json` e `testes/regras.test.js`.
   *Pronto quando:* os testes provam que uma pessoa não lê nem grava os dados de outra, que o administrador não lê livros e que suspensos e não cadastrados não entram.
3. **Base do código** (pronta): Vite e divisão do `app.js`, sem mudar nenhuma tela. Ainda usa a planilha.
   *Pronto quando:* as telas estão iguais às atuais no computador e no celular.
4. **Entrada e dados** (pronta, conferida com a conta do administrador no site de teste): Google, livros, capas, ajustes e livros excluídos.
   *Pronto quando:* uma mudança feita em um aparelho aparece no outro.
5. **Administração** (pronta no emulador, falta conferir no site de teste): liberar, suspender e excluir acessos; números por leitor; Exportar meus dados.
   *Pronto quando:* uma pessoa liberada pelo site consegue entrar, e os números dela aparecem na administração.
   **Telas para várias pessoas** (pronta no emulador): menu da conta no topo; Metas e listas e Conta com telas próprias; primeiros passos para quem ainda não tem livros; favorito no formulário; Bookie como mascote inicial; uma faixa por mês na Estante.
6. **Importação** (feita com os dados reais): cada leitor importa os próprios livros em **Trazer livros**. A Emilia entra com o Google dela e informa o usuário e a senha antigos; o site lê a planilha pelo script atual, mostra os totais, grava e compara o banco com o que veio. O administrador não precisa da senha dela. Os livros não passam pelo repositório e não mudam na planilha; o script só anota a entrada e completa ID que falte, como já fazia. Importar de novo atualiza, sem repetir. A mesma tela restaura um arquivo de Exportar meus dados.
   *Pronto quando:* total de livros, total por ano, metas, citações e capas batem com a planilha.
7. **Troca** (feita; a `main` tem só o aviso, e o site antigo completo está no commit `c14b0cb`): importar de novo, para trazer o que entrou no site antigo desde a primeira vez. Trocar a página do site antigo (branch `main`) por um aviso com o endereço novo, o que também impede gravações por ele. Guardar a planilha como cópia por alguns meses.

## Trabalhar no código

**Não juntar esta branch à `main` antes da etapa 7.** O site atual é publicado a partir da `main`, sem montagem, e pararia de funcionar.

| Comando | O que faz |
|---|---|
| `npm install` | Instala os pacotes; precisa de Node 24 |
| `npm run dev` | Abre o site no computador e atualiza a cada mudança |
| `npm run build` | Monta o site em `dist/` |
| `npm run testar:regras` | Testa as regras do banco |
| `npm run testar:telas` | Testa o site com dois aparelhos simulados; na primeira vez, rodar antes `npx playwright install chromium` |
| `npm run publicar` | Monta e publica o site e as regras no projeto real; pede antes `npx firebase login`. Só é preciso quando `firestore.rules` muda: o site é publicado pelo GitHub a cada mudança na `main` (`.github/workflows/publicar.yml`), com a chave criada por `npx firebase init hosting:github` |

Em `src/`: `main.js` é a partida; `navegacao.js` escolhe a tela; `telas/` tem uma tela por arquivo; `acoes.js` responde aos toques; `dados/` fala com o banco.

## Rodar os testes

Precisa de Node 24 e Java 25. Tudo roda no computador, com dados fictícios, sem acessar o projeto real.

```bash
npm install
```

```bash
npm run testar:regras
```

## Para criar o projeto (etapa 1)

Os nomes no painel podem mudar um pouco.

1. Em https://console.firebase.google.com, criar um projeto. O Google Analytics não é necessário. O identificador do projeto não muda depois.
2. **Authentication:** ativar o provedor **Google**.
3. **Firestore:** criar o banco na edição Standard, em `southamerica-east1`, no **modo de produção**, que começa fechado.
4. **Configurações do projeto > Seus apps:** registrar um app da Web e copiar a configuração (`firebaseConfig`). Ela é pública e pode ir para o repositório.
5. Não ativar o plano Blaze. Não enviar a ninguém arquivos de conta de serviço, que dão acesso total.

## Riscos

| Risco | Cuidado |
|---|---|
| Uma regra errada expõe dados | Testes automáticos antes de cada publicação |
| O limite diário acaba | Capas separadas, buscadas só quando aparecem; o serviço volta quando a cota renova |
| Perda de dados sem cópia automática | Exportar meus dados, lixeira e a planilha guardada |
| O site antigo e o novo recebem livros ao mesmo tempo | Importar no dia da troca e fechar o antigo para gravações |
| E-mail cadastrado diferente do usado no Google | A tela de recusa mostra o e-mail exato |

## Defeitos da versão atual que a migração precisa evitar

- Data com ano de 5 dígitos trava a fila de gravação (`js/planilha.js`, `enviar`). O formulário e as regras passam a recusar.
- Salvar um livro depois de a primeira busca falhar grava uma cópia incompleta e prende o site na abertura (`js/planilha.js`, `guardarCopia` e `aplicar`).
- Mudanças em Personalizar sem dados carregados são ignoradas sem aviso.
- A citação do dia troca às 21h, porque usa o horário de Londres (`js/app.js`, bloco `citacao`).
- Texto digitado em Personalizar pode sumir quando chegam dados de outro aparelho.
