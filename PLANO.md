# Bookie: plano do projeto

Site pessoal para registrar e acompanhar livros lidos, inspirado na planilha "PLANNER LITERÁRIO". Roda no GitHub Pages, sem servidor.

## Da planilha para o sistema

| Planilha | Sistema |
|---|---|
| Uma tabela por mês | Estante com seletor de meses |
| Total do mês | Cabeçalho do mês, calculado |
| Livro, Autor, Data de Início, Data de Término, Gênero, Formato, Nota | Os mesmos campos, mais a capa (opcional) |
| Mascote ao lado da tabela | Mascote no topo, trocável em Personalizar |

## Telas

| Tela | Endereço | O que mostra |
|---|---|---|
| Início | `#/painel` | Página montada com blocos escolhidos por quem usa |
| Estante | `#/estante` | Abas Lidos, Lendo e Quero ler. Lidos mostra o ano todo (abre assim) ou um mês, do mais recente ao mais antigo; setas e um menu único trocam mês e ano. Filtros, ordem, capas em três tamanhos ou lista (a escolha fica no aparelho). Busca por título, autor ou gênero em todos os anos |
| Leitura | `#/leitura` | O cronômetro, na sala do castelo do Conde Pompom. Começar, pausar, terminar e dizer até que página leu. Ele lê o próprio livro junto e comenta a história |
| Página do livro | `#/livro/id` | Capa, dados, nota, progresso (página atual e total), tempo lendo, ritmo e anotações, que são salvas sozinhas. Tocar num livro abre esta página; o formulário fica em Editar |
| Estatísticas | `#/estatisticas` | Um ano ou todos: ritmo ou livros por ano, notas, formatos, autores e favoritos |
| Conquistas | `#/conquistas` | Do ano: o cacto da meta e as medalhas de Livros no ano, com filtro de ano (abre sempre no atual). O cacto se mexe de um jeito em cada fase e se chama Caco, até a pessoa trocar o nome em Personalizar. De sempre: Livros lidos, Autores diferentes e Metas alcançadas. Tocar em um cartão mostra o livro e o dia de cada medalha. Tocar no cacto mostra as 11 fases dele, todas se mexendo. Tudo é contado a partir dos livros; só o nome do cacto é guardado |
| Personalizar | `#/personalizar` | Três seções: Página inicial, Mascote e citações, Aparência. Abre pelo menu da conta, abaixo de Metas e listas |
| Entrar | `#/entrar` | Usuário e senha; primeiro acesso pelo convite. É a única tela para quem não entrou |
| Administração | `#/admin` | Visão geral, Usuários, Atividade e Dados; só para administradores |
| Novo livro / Editar | janela sobre a tela atual | Formulário do livro; "Quero ler" esconde as datas e a nota, "Estou lendo" esconde término e nota, "Já li" mostra tudo |

## Página inicial em blocos

Inspirada na ideia do KOReader: cada pessoa escolhe o que aparece.

- **Blocos:** seu nome (quem está na conta, com o mascote e o nome do planner), relógio, mascote, citação, lendo agora, livros da meta, quero ler, meta do ano, resumo do ano, livros por mês, por gênero, calendário, últimos lidos, favoritos e todos os anos.
- **Editar página:** mostrar, ocultar, arrastar (ou usar as setas) para mudar a ordem e escolher largura meia ou inteira. No celular, todos ocupam a largura inteira.
- **Modelos prontos:** Companhia (o ponto de partida de quem nunca salvou a página), Completo, Leitor, Aconchego e Números. Aplicar um modelo substitui a arrumação atual.
- **Terminei:** no bloco Lendo agora, registra término e nota sem abrir o formulário completo.
- **Começar:** no bloco Quero ler e na Estante, passa o livro para Lendo com a data de hoje.
- **Livros da meta:** os livros escolhidos para um ano, inclusive anos passados. A fila rola de lado, com a barra à vista **Escolher livros** marca vários de uma vez; o que já foi lido continua no quadro, marcado.
- **Mascote:** galeria com imagens próprias; a fala é automática, e muda ao tocar nele, ou escrita pela pessoa.
- **Citações:** coleção própria; uma por dia, com botão para trocar.
- **Calendário:** marca os dias entre o início e o término de cada livro, não os dias em que a leitura de fato aconteceu.

## Princípios de layout

- O conteúdo aparece antes dos controles: cada tela tem um título, uma linha de resumo e poucos controles à direita.
- A cor de destaque fica para ações, seleção e gráficos; os fundos são neutros.
- Cada ação tem um lugar só: "Novo livro" fica no menu, e a tela vazia repete o convite.
- Livro sem imagem ganha uma capa com a inicial do título; gênero, formato e datas ficam na tabela e no formulário.
- No celular, a navegação fica embaixo, com ícones, Novo livro no meio e Mais na ponta, e a tabela vira lista. A aba aberta tem um fundo atrás do ícone; tocar nela sobe a tela, e a Estante volta ao ano e ao ponto em que estava.
- Mais abre um painel que sobe da borda de baixo, com Listas e Conquistas em destaque. O Voltar do aparelho, um toque fora ou puxar para baixo só fecham o painel.

## Regras

- O planner é permanente: guarda os livros de todos os anos no mesmo lugar. O ano é um filtro de navegação e abre no ano atual.
- Cada ano tem a própria meta. Sem meta definida, vale a do ano anterior mais próximo; se não houver nenhuma, a página inicial mostra só o total. Um ano pode ser marcado como “Sem meta” (guardado em `semMeta`, na aba `Config`): ele não herda meta de outro ano.
- O livro conta no mês e no ano da **data de término**.
- Sem data de término, ele está em leitura: aparece na aba Lendo, com a data de início, e não entra nos totais.
- Sem data nenhuma, ele está em Quero ler: não tem nota e não entra em nenhum total nem nos números da administração. Pode ter o ano em que a pessoa quer ler (`quando`); a escolha continua no livro depois de lido.
- O histórico de leitura nunca se perde: voltar um livro para Quero ler, ou reler, guarda a leitura registrada em `leituras`. Ela continua contando no ano em que terminou, e só é apagada a pedido, na página do livro. O progresso pode ser digitado em porcentagem, mas o que fica guardado é a página. Uma leitura interrompida é retomada com o mesmo início e página. A meta de um ano se escolhe na página do livro, sem mudar a situação.
- Colocar livros na meta aumenta o número guardado do ano, se os já lidos mais os escolhidos que faltam ler passarem dele. Tirar livros não diminui; para isso, há Metas e listas.
- Nota de 0,5 a 5, com meia estrela, opcional. Livro sem nota não entra na média.
- Gênero e formato são opcionais: a planilha original só passou a prevê-los em 2027.
- Cada mês tem uma cor, que começa com a da planilha original e pode ser trocada em Personalizar.
- O cronômetro da Leitura conta pela hora em que começou, e não por batidas: continua certo com a tela apagada, em outra tela ou com o site fechado. O relógio em andamento fica só no aparelho (`bookie-leitura`); ao salvar, a leitura vai para a conta (`tempos`), com livro, dia em que começou, minutos e páginas. Enquanto o banco não confirma, ela espera no aparelho e é enviada de novo na próxima abertura.
- Tempo lendo, ritmo e quanto falta contam só a leitura atual do livro; uma releitura começa do zero.
- O Pompom avança uma página a cada dois minutos lidos pela pessoa, somando tudo: a página dele é calculada, não guardada. Os livros e as falas ficam em `src/companhia.js`. Uma vela se acende a cada dez minutos.
- Todos os totais são calculados a partir dos livros; nada é digitado à mão.

## Dados de um livro

`id`, `titulo`, `autor`, `inicio` (AAAA-MM-DD, ou vazio em Quero ler), `termino` (AAAA-MM-DD ou vazio), `genero`, `formato`, `nota` (0,5 a 5, de meia em meia, ou vazio), `favorito`, `capa` (imagem ou vazio), `quando` (ano, AAAA, em que a pessoa quer ler ou de cuja meta o livro fez parte), `paginas`, `pagina` (só durante a leitura) e `anotacoes` (até 5 mil caracteres); `leituras` (leituras anteriores, com datas e nota); os cinco só existem se foram preenchidos

## Tecnologia

HTML, CSS e JavaScript puros, sem etapa de build: o que está na pasta é o que vai para o ar. A navegação usa `#/` porque o GitHub Pages não redireciona rotas para o `index.html`.

## Onde os livros ficam guardados

**Decidido:** em uma planilha no Google Drive, para acessar de vários aparelhos.

**Ligação escolhida:** Google Apps Script, um pequeno script dentro da própria planilha que lê e grava os livros a pedido do site.

- Planilha no formato Google Planilhas (um `.xlsx` no Drive precisa ser convertido).
- Aba `Livros`, com uma linha por livro, de todos os anos, e as colunas de "Dados de um livro". O mês é calculado pela data, sem uma aba por mês.
- Aba `Citacoes`, com texto e fonte.
- Aba `Metas`, com ano e quantidade de livros.
- Aba `Config`, com as escolhas de Personalizar e a arrumação da página inicial, iguais em todos os aparelhos.
- Aba `Listas`, com as opções de gênero e formato. Aba `Ajustes`, com o que foi corrigido na transferência; o site não usa.
- Os livros reais nunca vão para o repositório: o site só os recebe depois de entrar em uma conta.
- O script exige entrar com usuário e senha. O acesso fica no navegador de cada aparelho e **nunca entra no repositório**, que pode ser público.
- O endereço do script fica no site (`ENDERECO`, em `js/dados.js`) e é público; sozinho, não dá acesso a nada.
- Capas e mascote são reduzidos antes de salvar, porque uma célula aceita até 50 mil caracteres.
- O navegador guarda uma cópia para abrir rápido e consultar sem internet. O que for mudado sem conexão espera no aparelho e vai para a planilha quando a conexão voltar.
- Nada é salvo sozinho. Livros são gravados pelo botão da própria janela (Salvar livro, Concluir, Excluir); Personalizar, metas, listas e página inicial esperam em uma barra com Salvar e Descartar. Fechar o site sem salvar perde essas alterações, e o navegador avisa antes.
- Livro excluído no site vai para a aba `Excluídos` da planilha.
- Se o mesmo livro for mudado em dois aparelhos, vale a última gravação.

**Alternativa:** API do Google Planilhas com login do Google. O acesso é mais protegido, mas exige um projeto no Google Cloud e renovar a autorização com frequência (ela dura cerca de 1 hora).

## Usuários e administração

Entrada e conta em `js/conta.js`, administração em `js/admin.js`, permissões em `planilha/Codigo.gs`.

**Papéis**

- **Leitor:** tem o próprio planner (livros, metas, citações, cores, mascote) e não vê o dos outros.
- **Administrador:** cria, suspende e exclui usuários, gera convites, vê números, atividade e cópias de segurança. Não vê títulos de livros nem senhas.
- Usuários iniciais: `emilia` (leitor), dona dos 331 livros atuais, e `admin` (administrador), conta separada.

**Onde ficam os dados:** na mesma planilha, com abas separadas por usuário. Assim o script continua sem acesso ao resto do Drive.

| Aba | Conteúdo |
|---|---|
| `Livros`, `Metas`, `Citacoes`, `Listas`, `Config` | Dados da emilia, nas mesmas abas de hoje; nada é movido |
| `Livros.julia`, `Metas.julia`… | Criadas pelo script para cada novo usuário |
| `Usuarios` | Nome, papel, situação e último acesso |
| `Atividade` | Quem fez o quê e quando, por 90 dias |
| `Cópia AAAA-MM-DD Livros…` | Ocultas; livros de cada leitor, uma vez por semana, as duas mais recentes |
| `Removido … ` | Ocultas; abas de quem foi excluído |

**Entrada**

- O administrador cria o usuário e recebe um link de convite, que vale uma vez, por 7 dias. A própria pessoa cria a senha.
- A senha é transformada no navegador (PBKDF2) antes de sair; o script guarda só um resumo dela, fora da planilha.
- Cada aparelho recebe um acesso próprio, que pode ser cancelado sem afetar os outros.
- Cinco senhas erradas bloqueiam novas tentativas por 15 minutos.
- O script confere o usuário e o papel em cada pedido; esconder a tela no site não é proteção.

**Limites**

- Quem é dono da conta do Google, ou recebe acesso à planilha, vê os dados de todos os usuários.
- O Apps Script atende bem poucas pessoas (família, amigos), não um serviço aberto ao público.

**Passagem para o novo formato:** está em `planilha/CONECTAR.md`, na parte Atualizar.

## Etapas

1. **Telas** (pronta).
2. **Dados**: script (`planilha/Codigo.gs`) e ligação do site prontos. Instalado na conta do Google em 21/12/2026, seguindo `planilha/CONECTAR.md`.
3. **Planilha atual** (pronta): 331 livros de 2020 a 2026 passados para `Planner Literário - nova.xlsx`, com as correções listadas na aba `Ajustes`. Já está no Google Drive.
4. **Usuários e administração**: prontos e em uso desde 21/12/2026, com as contas `emilia` e `admin`.
5. **Publicação** (pronta): https://tawcesar26.github.io/planner-literario/, publicado a cada envio para a branch `main`. Ao mudar CSS ou JS, aumentar o `?v=` no `index.html`, para o navegador não usar arquivos antigos.
6. **Depois, se fizer falta**: busca automática de capas.
