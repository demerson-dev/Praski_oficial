# 🌱 Praski - API REST

Loja virtual de sementes e fertilizantes desenvolvida como Projeto Integrador do curso de TADS do IFPR, Campus Telêmaco Borba.

A aplicação é composta por:

- Uma **API REST** (rotas em `app/api/`);
- Um **banco de dados MySQL** (script em `database/schema.sql`);
- Uma **interface web** que consome a API (páginas em `app/`).

**Integrantes:** Demerson A. Sembraski, João V. da Silva, Phellipe R. Conceição e Victor L. da Silva.

---

## Sumário

1. [Tecnologias](#1---tecnologias)
2. [Como executar o projeto](#2---como-executar-o-projeto)
3. [Organização do projeto](#3---organização-do-projeto)
4. [Como uma requisição funciona](#4---como-uma-requisição-funciona)
5. [Páginas da interface](#5---páginas-da-interface)
6. [Banco de dados](#6---banco-de-dados)
7. [Informações gerais da API](#7---informações-gerais-da-api)
8. [Autenticação e controle de acesso](#8---autenticação-e-controle-de-acesso)
9. [Endpoints](#9---endpoints)
   - [Usuários e autenticação](#usuários-e-autenticação)
   - [Perfil](#perfil)
   - [Produtos](#produtos)
   - [Categorias](#categorias)
   - [Pedidos (cliente)](#pedidos-cliente)
   - [Pedidos (administração)](#pedidos-administração)
10. [Códigos HTTP utilizados](#10---códigos-http-utilizados)
11. [Testando com o Postman](#11---testando-com-o-postman)

---

## 1 - Tecnologias

| Tecnologia | Uso |
|---|---|
| Next.js 16 (App Router) | Front-end e API (Route Handlers) |
| React 19 | Interface |
| MySQL + mysql2 | Banco de dados e conexão |
| bcryptjs | Criptografia das senhas |
| jose | Criação e verificação do token JWT |
| zod | Validação dos dados recebidos |
| Tailwind CSS 4 | Estilização |

---

## 2 - Como executar o projeto

### Pré-requisitos

- [Node.js](https://nodejs.org/pt)
- MySQL (por exemplo, pelo XAMPP)

### Passo a passo

**1 - Instale as dependências:**

```bash
npm install
```

**2 - Crie o banco de dados** (com o MySQL ligado). No Windows, com XAMPP:

```bash
C:\xampp\mysql\bin\mysql.exe -u root --default-character-set=utf8mb4 < database\schema.sql
```

> Use `--default-character-set=utf8mb4` para que os acentos sejam importados corretamente.
> Se o banco `praski` já foi criado antes, não precisa criar de novo: as tabelas continuam as mesmas.

**3 - Copie o arquivo `.env.example` para `.env.local`** e preencha com os dados do seu MySQL:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=praski

JWT_SECRET=troque-por-uma-chave-secreta
```

**4 - Inicie o servidor de desenvolvimento:**

```bash
npm run dev
```

**5 - Acesse** [http://localhost:3000](http://localhost:3000).

### Criando um administrador

O script `database/schema.sql` já cria um administrador inicial. O e-mail e a senha dele estão no comentário no final do script. Troque a senha pela página **Meu perfil** depois do primeiro login.

Todo usuário cadastrado pelo site é criado como **cliente**. Para tornar outro usuário administrador, execute no banco:

```sql
UPDATE usuarios SET tipo = 'admin' WHERE email = 'email@exemplo.com';
```

> Depois disso, é necessário sair e entrar novamente no sistema, pois o tipo do usuário fica gravado no token de login.

---

## 3 - Organização do projeto

Cada pasta tem uma função só:

| Pasta | O que tem |
|---|---|
| `app/api/` | As rotas da API. Cada rota só confere o acesso, valida os dados, chama o repository e responde |
| `repositories/` | Todo o SQL do projeto, um arquivo por tabela. É a única parte que fala com o banco |
| `lib/validators/` | As regras de cada campo, escritas com zod (um arquivo por entidade) |
| `lib/` | Peças de apoio: conexão com o banco, token JWT e tratamento de erros |
| `types/` | O formato dos dados que a API devolve (usado pelas telas) |
| `app/` e `components/` | As páginas da interface e os pedaços de tela reaproveitados |
| `proxy.ts` | Autenticação por rotas: bloqueia páginas para quem não está logado |

```text
Praski-main/
├── app/
│   ├── api/                          ★ A API: cada pasta vira um endereço e o route.ts tem os métodos HTTP
│   │   ├── usuarios/route.ts         POST: cadastro (valida, gera o hash da senha e grava)
│   │   ├── login/route.ts            POST: confere a senha e devolve o token JWT
│   │   ├── logout/route.ts           POST: apaga o token
│   │   ├── sessao/route.ts           GET: quem está logado
│   │   ├── perfil/route.ts           GET e PUT: ver e editar o próprio perfil
│   │   ├── produtos/route.ts         GET (lista + filtros) e POST (cadastra)
│   │   ├── produtos/[id]/route.ts    GET, PUT e DELETE de um produto
│   │   ├── categorias/route.ts       GET (lista) e POST (cadastra)
│   │   ├── categorias/[id]/route.ts  PUT e DELETE de uma categoria
│   │   ├── pedidos/route.ts          GET (meus pedidos + filtros) e POST (cria o pedido)
│   │   └── admin/pedidos/            GET (todos os pedidos) e PUT /{id} (muda o status)
│   ├── layout.tsx                    menu, conteúdo e rodapé, igual em todas as páginas
│   ├── globals.css                   Tailwind + classes reaproveitadas (.botao, .campo, .caixa...)
│   └── page.tsx, produtos/, carrinho/, cadastro/, login/, perfil/, pedidos/, admin/, contato/
│                                     as páginas da interface
│
├── repositories/                     ★ Só SQL: a única camada que fala com o banco
│   ├── usuarioRepository.ts
│   ├── categoriaRepository.ts
│   ├── produtoRepository.ts
│   └── pedidoRepository.ts           (inclui as transações de criar pedido e mudar status)
│
├── lib/                              ★ Peças de apoio
│   ├── db.ts                         conexão com o MySQL + selecionar(), executar() e transacao()
│   ├── http.ts                       rota() (trata os erros de todas as rotas), ErroApi, lerId(), lerFiltros()
│   ├── auth.ts                       token JWT: iniciarSessao(), exigirLogin() e exigirAdmin()
│   ├── validators/                   regras do zod: usuario.ts, categoria.ts, produto.ts, pedido.ts
│   ├── front.ts                      (front-end) api() para chamar a API, dinheiro() e useFormulario()
│   └── carrinho.ts                   (front-end) useCarrinho(): carrinho salvo no navegador
│
├── components/                       pedaços de tela reaproveitados
│   ├── Menu.tsx
│   ├── CardProduto.tsx               cartão do produto (página inicial e lista)
│   ├── ListaPedidos.tsx              lista de pedidos com filtros (cliente e admin)
│   ├── AdminProdutos.tsx
│   └── AdminCategorias.tsx
│
├── types/                            Usuario.ts, Categoria.ts, Produto.ts, Pedido.ts
├── proxy.ts                          autenticação por rotas (/perfil, /pedidos e /admin)
├── database/schema.sql               cria o banco, as 5 tabelas e os dados iniciais
├── public/img/                       imagens dos produtos
├── .env.example                      modelo das variáveis (sem valores reais)
└── README.md                         esta documentação (RNF006)
```

---

## 4 - Como uma requisição funciona

Exemplo: o administrador cadastra um produto pela tela (`POST /api/produtos`).

1. A tela `components/AdminProdutos.tsx` chama `api("/produtos", "POST", form)` (função de `lib/front.ts`).
2. O Next entrega a requisição para `app/api/produtos/route.ts`.
3. `exigirAdmin()` lê o token do cookie: sem login responde **401**; se não for admin, responde **403**.
4. `esquemaProduto.parse()` (zod) valida o corpo: um campo inválido responde **400** com a mensagem daquele campo.
5. A rota confere se a categoria existe e grava o produto, chamando os repositories.
6. A resposta volta em JSON com o código **201 Created**.

O código da rota é exatamente esses passos:

```ts
export const POST = rota(async (req) => {
  await exigirAdmin();
  const produto = esquemaProduto.parse(await req.json());
  if (!(await buscarCategoria(produto.categoria_id))) throw new ErroApi(400, "Essa categoria não existe.");

  const id = await criarProduto(produto);
  return Response.json({ id, ...produto }, { status: 201 });
});
```

Quando algum passo dá errado, ele lança um erro (`throw`). A função `rota()`, de `lib/http.ts`, captura esse erro e responde no formato `{ "erro": "mensagem" }` com o código HTTP certo:

| Erro lançado | Código | Exemplo |
|---|---|---|
| `throw new ErroApi(404, "...")` | o código informado | Produto não encontrado |
| Erro do zod (dado inválido) | 400 | O preço precisa ser maior que zero |
| Corpo que não é JSON | 400 | Corpo da requisição inválido |
| Qualquer outro erro | 500 | Erro interno no servidor |

Por isso as rotas não precisam de `try/catch`: todo o tratamento de erro fica em um lugar só.

---

## 5 - Páginas da interface

| Página | O que faz | Precisa de login? |
|---|---|---|
| `/` | Página inicial com categorias e produtos em destaque | Não |
| `/produtos` | Lista de produtos com filtros | Não |
| `/produtos/{id}` | Detalhes de um produto | Não |
| `/carrinho` | Itens do carrinho e finalização do pedido | Só para finalizar |
| `/cadastro` | Cadastro de usuário | Não |
| `/login` | Login | Não |
| `/perfil` | Edição dos dados e da senha do usuário | Sim |
| `/pedidos` | Pedidos do usuário, com filtros por status e data | Sim |
| `/admin` | Gerenciamento de produtos, categorias e pedidos | Sim (admin) |
| `/contato` | Contato da equipe | Não |

As páginas `/perfil`, `/pedidos` e `/admin` são protegidas pelo `proxy.ts` (autenticação por rotas): antes de abrir a página, o Next confere o token. Sem login, a pessoa vai para `/login`. Quem não é admin e tenta abrir `/admin` volta para o início.

A proteção dos dados fica na própria API, que recusa as requisições sem token (veja a [seção 8](#8---autenticação-e-controle-de-acesso)).

Todas as telas chamam a API pela função `api()` de `lib/front.ts`. Os dados nunca são lidos do banco direto pela tela (RNF003).

O carrinho fica guardado no navegador (`localStorage`) e só vira pedido quando é enviado para `POST /api/pedidos`.

---

## 6 - Banco de dados

Modelo relacional com **5 tabelas**:

```text
usuarios (1) ──── (N) pedidos (1) ──── (N) itens_pedido (N) ──── (1) produtos (N) ──── (1) categorias
```

| Tabela | Campos | Descrição |
|---|---|---|
| `usuarios` | id, nome, email (único), senha_hash, tipo (`cliente` ou `admin`), criado_em | Usuários do sistema. A senha é armazenada criptografada com bcrypt. |
| `categorias` | id, nome (único) | Categorias dos produtos. |
| `produtos` | id, nome, descricao, preco, embalagem, estoque, imagem, categoria_id | Recurso principal. Cada produto pertence a uma categoria. |
| `pedidos` | id, usuario_id, status (`pendente`, `pago`, `enviado` ou `cancelado`), total, criado_em | Pedidos feitos pelos usuários. |
| `itens_pedido` | id, pedido_id, produto_id, quantidade, preco_unitario | Produtos de cada pedido, com o preço do momento da compra. |

**Regras de integridade:**

- Uma categoria com produtos **não pode ser excluída**.
- Um produto que já foi vendido (presente em algum pedido) **não pode ser excluído**.
- Ao excluir um pedido, seus itens são excluídos junto (`ON DELETE CASCADE`).
- Criar um pedido e cancelar um pedido acontecem dentro de uma **transação**: ou tudo é gravado, ou nada é gravado.

---

## 7 - Informações gerais da API

- **URL base (local):** `http://localhost:3000/api`
- **URL base (produção):** a definir após o deploy na Azure
- **Formato:** todas as requisições e respostas usam JSON. Nas requisições com corpo, envie o cabeçalho `Content-Type: application/json`.
- **Formato dos erros:** sempre que ocorre um erro, a API responde com um objeto contendo a mensagem:

  ```json
  { "erro": "Mensagem explicando o problema." }
  ```

- **Corpo inválido:** se o corpo da requisição não for um JSON válido, a resposta é `400` com `{ "erro": "Corpo da requisição inválido." }`.
- **Erro inesperado:** a resposta é `500` com `{ "erro": "Erro interno no servidor." }`.
- **id inválido:** em qualquer rota com `{id}`, um valor que não é número inteiro maior que zero responde `400` com `{ "erro": "Código inválido." }`.
- **Valores decimais:** os campos `preco`, `total` e `preco_unitario` vindos do banco são retornados como texto (ex.: `"15.00"`).
- **Filtros vazios:** um filtro enviado sem valor (ex.: `?categoria=`) é ignorado.

### Resumo dos endpoints

| Método | Endpoint | Acesso | Descrição |
|---|---|---|---|
| POST | `/api/usuarios` | Público | Cadastra um usuário |
| POST | `/api/login` | Público | Faz login |
| POST | `/api/logout` | Público | Faz logout |
| GET | `/api/sessao` | Logado | Retorna o usuário logado |
| GET | `/api/perfil` | Logado | Consulta os dados do usuário logado |
| PUT | `/api/perfil` | Logado | Edita os dados do usuário logado |
| GET | `/api/produtos` | Público | Lista produtos (com filtros) |
| GET | `/api/produtos/{id}` | Público | Consulta um produto |
| POST | `/api/produtos` | Admin | Cadastra um produto |
| PUT | `/api/produtos/{id}` | Admin | Edita um produto |
| DELETE | `/api/produtos/{id}` | Admin | Exclui um produto |
| GET | `/api/categorias` | Público | Lista categorias |
| POST | `/api/categorias` | Admin | Cadastra uma categoria |
| PUT | `/api/categorias/{id}` | Admin | Edita uma categoria |
| DELETE | `/api/categorias/{id}` | Admin | Exclui uma categoria |
| GET | `/api/pedidos` | Logado | Lista os pedidos do usuário logado (com filtros) |
| POST | `/api/pedidos` | Logado | Cria um pedido |
| GET | `/api/admin/pedidos` | Admin | Lista todos os pedidos (com filtros) |
| PUT | `/api/admin/pedidos/{id}` | Admin | Altera o status de um pedido |

---

## 8 - Autenticação e controle de acesso

A autenticação utiliza **JWT (JSON Web Token)**, guardado em um cookie `httpOnly` chamado `token`.

1. O usuário faz login em `POST /api/login`.
2. A API devolve o cookie `token` (válido por 7 dias), que contém `id`, `nome` e `tipo` do usuário.
3. Nas próximas requisições, o navegador (ou o Postman) envia o cookie automaticamente.
4. As rotas protegidas leem esse cookie para identificar o usuário.

### Onde isso fica no código

| Arquivo | Função | O que faz |
|---|---|---|
| `lib/auth.ts` | `iniciarSessao()` | Cria o token e grava o cookie (login) |
| `lib/auth.ts` | `exigirLogin()` | Usada nas rotas que precisam de login. Responde 401 se não houver token válido |
| `lib/auth.ts` | `exigirAdmin()` | Usada nas rotas de admin. Responde 401 sem login e 403 se não for admin |
| `proxy.ts` | `proxy()` | Protege as páginas `/perfil`, `/pedidos` e `/admin` (autenticação por rotas) |

### Níveis de acesso

| Nível | Quem pode acessar |
|---|---|
| Público | Qualquer pessoa, sem login |
| Logado | Qualquer usuário autenticado |
| Admin | Apenas usuários com `tipo = 'admin'` |

### Respostas para quem não tem acesso

```json
// 401 Unauthorized — não está logado
{ "erro": "Faça login para continuar." }
```

```json
// 403 Forbidden — está logado, mas não é admin
{ "erro": "Você não tem permissão para esta ação." }
```

---

## 9 - Endpoints

## Usuários e autenticação

### `POST /api/usuarios` - Cadastrar usuário

**Acesso:** Público

**Corpo da requisição:**

| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `nome` | texto | Sim | Mínimo de 2 caracteres |
| `email` | texto | Sim | E-mail válido e ainda não cadastrado |
| `senha` | texto | Sim | Mínimo de 6 caracteres |

**Exemplo de requisição:**

```http
POST /api/usuarios
Content-Type: application/json

{
  "nome": "Maria Souza",
  "email": "maria@email.com",
  "senha": "123456"
}
```

**Exemplo de resposta - 201 Created:**

```json
{
  "id": 5,
  "nome": "Maria Souza",
  "email": "maria@email.com"
}
```

**Possíveis respostas:**

| Código | Situação | Exemplo |
|---|---|---|
| 201 | Usuário criado | - |
| 400 | Dados inválidos | `{ "erro": "A senha precisa ter pelo menos 6 caracteres." }` |
| 409 | E-mail já cadastrado | `{ "erro": "Já existe um usuário com esse e-mail." }` |

---

### `POST /api/login` - Fazer login

**Acesso:** Público

**Corpo da requisição:**

| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `email` | texto | Sim | E-mail válido |
| `senha` | texto | Sim | Não pode ser vazia |

**Exemplo de requisição:**

```http
POST /api/login
Content-Type: application/json

{
  "email": "maria@email.com",
  "senha": "123456"
}
```

**Exemplo de resposta - 200 OK:**

```json
{
  "id": 5,
  "nome": "Maria Souza",
  "tipo": "cliente"
}
```

A resposta também envia o cabeçalho `Set-Cookie` com o cookie `token`.

**Possíveis respostas:**

| Código | Situação | Exemplo |
|---|---|---|
| 200 | Login feito com sucesso | - |
| 400 | Dados inválidos | `{ "erro": "Informe um e-mail válido." }` |
| 401 | E-mail ou senha errados | `{ "erro": "E-mail ou senha incorretos." }` |

---

### `POST /api/logout` - Fazer logout

**Acesso:** Público

Apaga o cookie `token`. Não precisa de corpo.

**Exemplo de resposta - 200 OK:**

```json
{ "ok": true }
```

---

### `GET /api/sessao` - Usuário logado

**Acesso:** Logado

Retorna os dados do usuário que está no token. É usada pelo menu da interface para saber quem está logado.

**Exemplo de resposta - 200 OK:**

```json
{
  "id": 5,
  "nome": "Maria Souza",
  "tipo": "cliente"
}
```

**Possíveis respostas:**

| Código | Situação | Exemplo |
|---|---|---|
| 200 | Usuário logado | - |
| 401 | Ninguém logado ou token inválido | `{ "erro": "Faça login para continuar." }` |

---

## Perfil

### `GET /api/perfil` - Consultar meus dados

**Acesso:** Logado

**Exemplo de resposta - 200 OK:**

```json
{
  "id": 5,
  "nome": "Maria Souza",
  "email": "maria@email.com",
  "tipo": "cliente",
  "criado_em": "2026-11-03T04:50:00.000Z"
}
```

**Possíveis respostas:**

| Código | Situação | Exemplo |
|---|---|---|
| 200 | Dados encontrados | - |
| 401 | Não está logado | `{ "erro": "Faça login para continuar." }` |
| 404 | Usuário não existe mais | `{ "erro": "Usuário não encontrado." }` |

---

### `PUT /api/perfil` - Editar meus dados

**Acesso:** Logado

**Corpo da requisição:**

| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `nome` | texto | Sim | Mínimo de 2 caracteres (espaços nas pontas são ignorados) |
| `email` | texto | Sim | E-mail válido e não usado por outro usuário |
| `senha_atual` | texto | Só para trocar a senha | Senha atual do usuário |
| `nova_senha` | texto | Não | Mínimo de 6 caracteres. Se for enviada, `senha_atual` também é obrigatória |

**Exemplo de requisição (alterando nome e senha):**

```http
PUT /api/perfil
Content-Type: application/json

{
  "nome": "Maria S. Souza",
  "email": "maria@email.com",
  "senha_atual": "123456",
  "nova_senha": "novaSenha1"
}
```

**Exemplo de resposta - 200 OK:**

```json
{
  "id": 5,
  "nome": "Maria S. Souza",
  "email": "maria@email.com"
}
```

A resposta também envia um novo cookie `token`, pois o nome pode ter mudado.

**Possíveis respostas:**

| Código | Situação | Exemplo |
|---|---|---|
| 200 | Dados atualizados | - |
| 400 | Dados inválidos | `{ "erro": "Informe a senha atual para trocar a senha." }` |
| 401 | Não está logado | `{ "erro": "Faça login para continuar." }` |
| 401 | Senha atual errada | `{ "erro": "A senha atual está incorreta." }` |
| 409 | E-mail já usado por outro usuário | `{ "erro": "Esse e-mail já está em uso." }` |

---

## Produtos

Produto é o **recurso principal** do sistema.

| Atributo | Tipo | Descrição |
|---|---|---|
| `id` | número | Identificador |
| `nome` | texto | Nome do produto |
| `descricao` | texto | Descrição |
| `preco` | decimal | Preço em reais |
| `embalagem` | texto | Tamanho da embalagem (ex.: 250g, 1kg) |
| `estoque` | número inteiro | Quantidade disponível |
| `imagem` | texto | Nome do arquivo da imagem, que deve estar em `public/img` |
| `categoria_id` | número | Categoria do produto (relacionamento com `categorias`) |

### `GET /api/produtos` - Listar produtos

**Acesso:** Público

**Parâmetros de consulta (query string)** - todos opcionais:

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `busca` | texto | Filtra pelo nome do produto (busca parcial) |
| `categoria` | número | Filtra pelo id da categoria |
| `preco_max` | número | Retorna produtos com preço menor ou igual ao valor |
| `estoque_baixo` | `true` | Retorna apenas produtos com estoque menor ou igual a 10 |

Os filtros podem ser combinados. O resultado vem ordenado pelo nome e cada produto traz o nome da sua categoria (`categoria`).

**Exemplo de requisição:**

```http
GET /api/produtos?categoria=3&preco_max=15&busca=sulfato
```

**Exemplo de resposta - 200 OK:**

```json
[
  {
    "id": 11,
    "nome": "Sulfato de Amônio",
    "descricao": "Fornece nitrogênio e enxofre para cultivos que pedem muito nutriente.",
    "preco": "15.00",
    "embalagem": "1kg",
    "estoque": 9,
    "imagem": "sulfato-de-amonio.png",
    "categoria_id": 3,
    "categoria": "Fertilizantes"
  }
]
```

Se nenhum produto for encontrado, a resposta é uma lista vazia (`[]`).

**Possíveis respostas:**

| Código | Situação | Exemplo |
|---|---|---|
| 200 | Lista retornada (pode ser vazia) | - |
| 400 | Filtro inválido | `{ "erro": "Categoria inválida." }` |

---

### `GET /api/produtos/{id}` - Consultar um produto

**Acesso:** Público

**Parâmetro de rota:** `id` - número inteiro maior que zero.

**Exemplo de requisição:**

```http
GET /api/produtos/1
```

**Exemplo de resposta - 200 OK:**

```json
{
  "id": 1,
  "nome": "Girassol Sol Noturno",
  "descricao": "Girassol exótico com pétalas vermelhas e amarelas, de 2 a 3 metros de altura.",
  "preco": "12.00",
  "embalagem": "250g",
  "estoque": 40,
  "imagem": "girassol-sol-noturno.png",
  "categoria_id": 1,
  "categoria": "Sementes de flores"
}
```

**Possíveis respostas:**

| Código | Situação | Exemplo |
|---|---|---|
| 200 | Produto encontrado | - |
| 400 | id inválido | `{ "erro": "Código inválido." }` |
| 404 | Produto não existe | `{ "erro": "Produto não encontrado." }` |

---

### `POST /api/produtos` - Cadastrar produto

**Acesso:** Admin

**Corpo da requisição:**

| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `nome` | texto | Sim | Mínimo de 2 caracteres |
| `descricao` | texto | Não | Se não for enviada, fica vazia |
| `preco` | número | Sim | Maior que zero |
| `embalagem` | texto | Sim | Não pode ser vazia |
| `estoque` | número inteiro | Sim | Zero ou mais |
| `imagem` | texto | Sim | Nome do arquivo em `public/img` |
| `categoria_id` | número inteiro | Sim | id de uma categoria existente |

Os campos numéricos também são aceitos como texto (ex.: `"12.50"`).

**Exemplo de requisição:**

```http
POST /api/produtos
Content-Type: application/json

{
  "nome": "Tomate Cereja",
  "descricao": "Tomate pequeno e doce, ótimo para vasos.",
  "preco": 8.5,
  "embalagem": "100g",
  "estoque": 30,
  "imagem": "tomate-cereja.png",
  "categoria_id": 2
}
```

**Exemplo de resposta - 201 Created:**

```json
{
  "id": 17,
  "nome": "Tomate Cereja",
  "descricao": "Tomate pequeno e doce, ótimo para vasos.",
  "preco": 8.5,
  "embalagem": "100g",
  "estoque": 30,
  "imagem": "tomate-cereja.png",
  "categoria_id": 2
}
```

**Possíveis respostas:**

| Código | Situação | Exemplo |
|---|---|---|
| 201 | Produto criado | - |
| 400 | Dados inválidos | `{ "erro": "O preço precisa ser maior que zero." }` |
| 400 | Categoria não existe | `{ "erro": "Essa categoria não existe." }` |
| 401 | Não está logado | `{ "erro": "Faça login para continuar." }` |
| 403 | Não é admin | `{ "erro": "Você não tem permissão para esta ação." }` |

---

### `PUT /api/produtos/{id}` - Editar produto

**Acesso:** Admin

**Parâmetro de rota:** `id` - número inteiro maior que zero.

**Corpo da requisição:** os mesmos campos do cadastro, todos enviados (a edição substitui o produto inteiro).

**Exemplo de requisição:**

```http
PUT /api/produtos/17
Content-Type: application/json

{
  "nome": "Tomate Cereja",
  "descricao": "Tomate pequeno e doce, ótimo para vasos.",
  "preco": 9.9,
  "embalagem": "100g",
  "estoque": 25,
  "imagem": "tomate-cereja.png",
  "categoria_id": 2
}
```

**Exemplo de resposta - 200 OK:**

```json
{
  "id": 17,
  "nome": "Tomate Cereja",
  "descricao": "Tomate pequeno e doce, ótimo para vasos.",
  "preco": 9.9,
  "embalagem": "100g",
  "estoque": 25,
  "imagem": "tomate-cereja.png",
  "categoria_id": 2
}
```

**Possíveis respostas:**

| Código | Situação | Exemplo |
|---|---|---|
| 200 | Produto atualizado | - |
| 400 | id inválido | `{ "erro": "Código inválido." }` |
| 400 | Dados inválidos | `{ "erro": "O estoque não pode ser negativo." }` |
| 400 | Categoria não existe | `{ "erro": "Essa categoria não existe." }` |
| 401 | Não está logado | `{ "erro": "Faça login para continuar." }` |
| 403 | Não é admin | `{ "erro": "Você não tem permissão para esta ação." }` |
| 404 | Produto não existe | `{ "erro": "Produto não encontrado." }` |

---

### `DELETE /api/produtos/{id}` - Excluir produto

**Acesso:** Admin

**Parâmetro de rota:** `id` - número inteiro maior que zero.

> Um produto que já aparece em algum pedido não pode ser excluído, para não deixar pedidos sem os seus itens.

**Exemplo de requisição:**

```http
DELETE /api/produtos/17
```

**Exemplo de resposta - 200 OK:**

```json
{ "ok": true }
```

**Possíveis respostas:**

| Código | Situação | Exemplo |
|---|---|---|
| 200 | Produto excluído | - |
| 400 | id inválido | `{ "erro": "Código inválido." }` |
| 401 | Não está logado | `{ "erro": "Faça login para continuar." }` |
| 403 | Não é admin | `{ "erro": "Você não tem permissão para esta ação." }` |
| 404 | Produto não existe | `{ "erro": "Produto não encontrado." }` |
| 409 | Produto já foi vendido | `{ "erro": "Este produto já foi vendido e não pode ser excluído." }` |

---

## Categorias

### `GET /api/categorias` - Listar categorias

**Acesso:** Público

O resultado vem ordenado pelo nome.

**Exemplo de resposta - 200 OK:**

```json
[
  { "id": 3, "nome": "Fertilizantes" },
  { "id": 2, "nome": "Sementes de alimentos" },
  { "id": 1, "nome": "Sementes de flores" }
]
```

---

### `POST /api/categorias` - Cadastrar categoria

**Acesso:** Admin

**Corpo da requisição:**

| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `nome` | texto | Sim | Mínimo de 2 caracteres e não pode repetir o nome de outra categoria |

**Exemplo de requisição:**

```http
POST /api/categorias
Content-Type: application/json

{ "nome": "Mudas" }
```

**Exemplo de resposta - 201 Created:**

```json
{ "id": 4, "nome": "Mudas" }
```

**Possíveis respostas:**

| Código | Situação | Exemplo |
|---|---|---|
| 201 | Categoria criada | - |
| 400 | Dados inválidos | `{ "erro": "O nome precisa ter pelo menos 2 letras." }` |
| 401 | Não está logado | `{ "erro": "Faça login para continuar." }` |
| 403 | Não é admin | `{ "erro": "Você não tem permissão para esta ação." }` |
| 409 | Nome repetido | `{ "erro": "Já existe uma categoria com esse nome." }` |

---

### `PUT /api/categorias/{id}` - Editar categoria

**Acesso:** Admin

**Parâmetro de rota:** `id` - número inteiro maior que zero.

**Corpo da requisição:** igual ao cadastro (`nome`).

**Exemplo de requisição:**

```http
PUT /api/categorias/4
Content-Type: application/json

{ "nome": "Mudas e plantas" }
```

**Exemplo de resposta - 200 OK:**

```json
{ "id": 4, "nome": "Mudas e plantas" }
```

**Possíveis respostas:**

| Código | Situação | Exemplo |
|---|---|---|
| 200 | Categoria atualizada | - |
| 400 | id inválido | `{ "erro": "Código inválido." }` |
| 400 | Dados inválidos | `{ "erro": "O nome precisa ter pelo menos 2 letras." }` |
| 401 | Não está logado | `{ "erro": "Faça login para continuar." }` |
| 403 | Não é admin | `{ "erro": "Você não tem permissão para esta ação." }` |
| 404 | Categoria não existe | `{ "erro": "Categoria não encontrada." }` |
| 409 | Nome repetido | `{ "erro": "Já existe uma categoria com esse nome." }` |

---

### `DELETE /api/categorias/{id}` - Excluir categoria

**Acesso:** Admin

**Parâmetro de rota:** `id` - número inteiro maior que zero.

> Uma categoria que ainda tem produtos não pode ser excluída.

**Exemplo de requisição:**

```http
DELETE /api/categorias/4
```

**Exemplo de resposta - 200 OK:**

```json
{ "ok": true }
```

**Possíveis respostas:**

| Código | Situação | Exemplo |
|---|---|---|
| 200 | Categoria excluída | - |
| 400 | id inválido | `{ "erro": "Código inválido." }` |
| 401 | Não está logado | `{ "erro": "Faça login para continuar." }` |
| 403 | Não é admin | `{ "erro": "Você não tem permissão para esta ação." }` |
| 404 | Categoria não existe | `{ "erro": "Categoria não encontrada." }` |
| 409 | Categoria tem produtos | `{ "erro": "Essa categoria ainda tem produtos e não pode ser excluída." }` |

---

## Pedidos (cliente)

### `GET /api/pedidos` - Listar meus pedidos

**Acesso:** Logado

Retorna apenas os pedidos do usuário logado, do mais recente para o mais antigo, cada um com a lista de itens.

**Parâmetros de consulta (query string)** - todos opcionais:

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `status` | texto | `pendente`, `pago`, `enviado` ou `cancelado` |
| `de` | data `AAAA-MM-DD` | Pedidos feitos a partir desta data |
| `ate` | data `AAAA-MM-DD` | Pedidos feitos até esta data (inclusive) |

**Exemplo de requisição:**

```http
GET /api/pedidos?status=pendente&de=2026-11-01&ate=2026-11-30
```

**Exemplo de resposta - 200 OK:**

```json
[
  {
    "id": 3,
    "status": "pendente",
    "total": "37.00",
    "criado_em": "2026-11-03T04:55:00.000Z",
    "cliente": "Maria Souza",
    "email": "maria@email.com",
    "itens": [
      { "pedido_id": 3, "produto_id": 1, "nome": "Girassol Sol Noturno", "quantidade": 1, "preco_unitario": "12.00" },
      { "pedido_id": 3, "produto_id": 2, "nome": "Hibisco Rosa", "quantidade": 1, "preco_unitario": "10.00" },
      { "pedido_id": 3, "produto_id": 9, "nome": "Sulfato de Magnésio", "quantidade": 1, "preco_unitario": "15.00" }
    ]
  }
]
```

**Possíveis respostas:**

| Código | Situação | Exemplo |
|---|---|---|
| 200 | Lista retornada (pode ser vazia) | - |
| 400 | Status inválido | `{ "erro": "Status inválido." }` |
| 400 | Data fora do formato AAAA-MM-DD | `{ "erro": "Data inválida." }` |
| 401 | Não está logado | `{ "erro": "Faça login para continuar." }` |

---

### `POST /api/pedidos` - Criar pedido

**Acesso:** Logado

O pedido é criado para o usuário logado, com status `pendente`. Funcionamento:

- O preço de cada item é buscado no banco, e **não** enviado pelo cliente.
- O estoque de cada produto é verificado e, se houver quantidade suficiente, é descontado.
- Tudo acontece em uma **transação**: se algum item falhar, nada é gravado.

**Corpo da requisição:**

| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `itens` | lista | Sim | Pelo menos 1 item |
| `itens[].produto_id` | número inteiro | Sim | id de um produto existente |
| `itens[].quantidade` | número inteiro | Sim | Mínimo 1 |

**Exemplo de requisição:**

```http
POST /api/pedidos
Content-Type: application/json

{
  "itens": [
    { "produto_id": 1, "quantidade": 2 },
    { "produto_id": 9, "quantidade": 1 }
  ]
}
```

**Exemplo de resposta - 201 Created:**

```json
{
  "id": 4,
  "status": "pendente",
  "total": 39
}
```

**Possíveis respostas:**

| Código | Situação | Exemplo |
|---|---|---|
| 201 | Pedido criado | - |
| 400 | Dados inválidos | `{ "erro": "O pedido precisa ter pelo menos um item." }` |
| 401 | Não está logado | `{ "erro": "Faça login para continuar." }` |
| 404 | Produto não existe | `{ "erro": "Produto 99 não encontrado." }` |
| 409 | Estoque insuficiente | `{ "erro": "Estoque insuficiente para Cosmos." }` |

---

## Pedidos (administração)

### `GET /api/admin/pedidos` - Listar todos os pedidos

**Acesso:** Admin

Funciona como `GET /api/pedidos`, mas retorna os pedidos de **todos** os usuários. Os campos `cliente` e `email` mostram de quem é cada pedido.

**Parâmetros de consulta:** os mesmos de `GET /api/pedidos` (`status`, `de`, `ate`).

**Exemplo de requisição:**

```http
GET /api/admin/pedidos?status=pago
```

**Exemplo de resposta - 200 OK:**

```json
[
  {
    "id": 2,
    "status": "pago",
    "total": "20.00",
    "criado_em": "2026-11-02T18:30:00.000Z",
    "cliente": "Maria Souza",
    "email": "maria@email.com",
    "itens": [
      { "pedido_id": 2, "produto_id": 5, "nome": "Milho Vermelho", "quantidade": 2, "preco_unitario": "10.00" }
    ]
  }
]
```

**Possíveis respostas:**

| Código | Situação | Exemplo |
|---|---|---|
| 200 | Lista retornada (pode ser vazia) | - |
| 400 | Status inválido | `{ "erro": "Status inválido." }` |
| 400 | Data fora do formato AAAA-MM-DD | `{ "erro": "Data inválida." }` |
| 401 | Não está logado | `{ "erro": "Faça login para continuar." }` |
| 403 | Não é admin | `{ "erro": "Você não tem permissão para esta ação." }` |

---

### `PUT /api/admin/pedidos/{id}` - Alterar status do pedido

**Acesso:** Admin

**Parâmetro de rota:** `id` - número inteiro maior que zero.

**Regras:**

- Ao mudar o status para `cancelado`, as quantidades dos itens voltam para o estoque.
- Um pedido cancelado não pode ser reaberto (não pode mudar para outro status).

**Corpo da requisição:**

| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `status` | texto | Sim | `pendente`, `pago`, `enviado` ou `cancelado` |

**Exemplo de requisição:**

```http
PUT /api/admin/pedidos/2
Content-Type: application/json

{ "status": "enviado" }
```

**Exemplo de resposta - 200 OK:**

```json
{ "id": 2, "status": "enviado" }
```

**Possíveis respostas:**

| Código | Situação | Exemplo |
|---|---|---|
| 200 | Status alterado | - |
| 400 | id inválido | `{ "erro": "Código inválido." }` |
| 400 | Status inválido | `{ "erro": "Status inválido." }` |
| 401 | Não está logado | `{ "erro": "Faça login para continuar." }` |
| 403 | Não é admin | `{ "erro": "Você não tem permissão para esta ação." }` |
| 404 | Pedido não existe | `{ "erro": "Pedido não encontrado." }` |
| 409 | Pedido cancelado | `{ "erro": "Um pedido cancelado não pode ser reaberto." }` |

---

## 10 - Códigos HTTP utilizados

| Código | Nome | Quando é usado |
|---|---|---|
| 200 | OK | Consulta, edição, exclusão, login ou logout feitos com sucesso |
| 201 | Created | Usuário, produto, categoria ou pedido criado |
| 400 | Bad Request | Dados inválidos, id inválido, filtro inválido ou JSON mal formatado |
| 401 | Unauthorized | Usuário não está logado, ou e-mail/senha incorretos |
| 403 | Forbidden | Usuário logado tentando acessar uma rota exclusiva de admin |
| 404 | Not Found | Registro (usuário, produto, categoria ou pedido) não encontrado |
| 409 | Conflict | Conflito com dados existentes: e-mail ou nome repetido, estoque insuficiente, exclusão bloqueada por relacionamento, pedido cancelado |
| 500 | Internal Server Error | Erro inesperado no servidor ou no banco de dados |

---

## 11 - Testando com o Postman

1. Faça o cadastro em `POST /api/usuarios`.
2. Faça login em `POST /api/login`. O Postman guarda o cookie `token` automaticamente e o envia nas próximas requisições para o mesmo endereço.
3. Teste as rotas que exigem login, como `GET /api/perfil` ou `POST /api/pedidos`.
4. Para testar as rotas de admin, entre com o administrador inicial ou torne o usuário administrador (veja [Criando um administrador](#criando-um-administrador)) e faça login novamente.
5. Para sair, use `POST /api/logout`.

> Nas requisições com corpo, selecione **Body → raw → JSON** no Postman.
