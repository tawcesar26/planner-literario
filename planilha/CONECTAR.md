# Conectar o planner à sua planilha

Para uma instalação nova, siga os passos 1 a 5. **Se a sua planilha já está ligada ao site com a chave antiga, vá direto para [Atualizar](#atualizar-quem-já-usa-a-chave-antiga).**

## 1. Enviar a planilha ao Google Drive

1. Abra [drive.google.com](https://drive.google.com) e envie o arquivo `Planner Literário - nova.xlsx`.
2. Abra o arquivo com o **Google Planilhas**.
3. No menu **Arquivo**, escolha **Salvar como Planilhas Google**. Abre uma cópia convertida: é ela que o site vai usar.
4. Pode apagar o `.xlsx` do Drive, para não editar o arquivo errado. Não compartilhe a planilha; o site não precisa disso.

## 2. Instalar o script

1. Na planilha convertida, abra **Extensões > Apps Script**.
2. Apague o que estiver no editor e cole todo o conteúdo de `planilha/Codigo.gs`.
3. Confira se o fuso em **Configurações do projeto** (engrenagem) é o de São Paulo ou o da sua cidade.
4. Salve com **Ctrl + S**.

## 3. Criar os usuários iniciais

1. Na barra do editor, escolha a função **configurar** e clique em **Executar**.
2. O Google pede autorização. Como o script é seu e não passou por revisão, aparece o aviso de app não verificado: clique em **Avançado** e depois em **Acessar (não seguro)**. O acesso pedido é só a esta planilha.
3. No **Registro de execução** aparecem dois convites, um da `emilia` e um do `admin`. Guarde os dois códigos.

Cada convite vale uma vez, por 7 dias. Não envie para quem não é dono da conta. Executar **configurar** de novo troca os convites de quem ainda não criou a senha.

## 4. Publicar o script

1. Clique em **Implantar > Nova implantação**.
2. Na engrenagem, escolha **App da Web**.
3. Em **Executar como**, deixe **Eu**. Em **Quem pode acessar**, escolha **Qualquer pessoa**.
4. Clique em **Implantar** e copie o **URL do app da Web**, que termina em `/exec`.

"Qualquer pessoa" permite que o site chame o script sem login do Google. Sem usuário e senha, o script não mostra nem altera nada.

## 5. Criar as senhas

1. No site, abra a tela **Entrar** e clique em **Tenho um convite**.
2. Cole o código da `emilia` e o endereço do script, e crie a senha.
3. Para o `admin`, repita em **outro navegador**: cada navegador guarda uma conta por vez.

## Atualizar (quem já usa a chave antiga)

Seus livros não saem do lugar. A chave antiga continua valendo até a `emilia` criar a senha.

1. Na planilha, use **Arquivo > Fazer uma cópia**, por segurança. Não mexa na cópia.
2. Na planilha original, abra **Extensões > Apps Script**, apague tudo e cole o conteúdo novo de `planilha/Codigo.gs`. Salve com **Ctrl + S**.
3. Escolha a função **configurar**, clique em **Executar** e guarde os dois convites que aparecem no **Registro de execução**.
4. Vá em **Implantar > Gerenciar implantações**, clique no lápis, em **Versão** escolha **Nova versão** e clique em **Implantar**. O endereço continua o mesmo.
5. No navegador em que o site já funciona, abra **Personalizar > Conta > Usar convite**, cole o código da `emilia` e crie a senha.
6. Em **outro navegador**, abra o site, clique em **Entrar > Tenho um convite**, cole o código do `admin` e o endereço do script, e crie a senha dele.

## No dia a dia

- **Outro aparelho:** em **Personalizar > Conta**, copie o link, abra no outro aparelho e entre com usuário e senha.
- **Novo usuário:** o administrador cria em **Usuários > Novo usuário** e envia o link do convite.
- **Esqueceu a senha:** o administrador gera um convite novo. Se foi o próprio administrador, execute a função **novoConviteAdmin** no Apps Script.
- **Editar direto na planilha:** pode. Só não renomeie as abas nem os títulos das colunas, e não mude a coluna Usuário da aba `Usuarios`.
- **Excluiu um livro sem querer:** ele fica na aba `Excluídos`. Recorte a linha e cole de volta na aba `Livros`.
- **Precisa de uma cópia de segurança:** as abas `Cópia …` ficam ocultas, em **Ver > Páginas ocultas**.
- **O script mudou:** cole a versão nova e repita o passo 4 de Atualizar.
