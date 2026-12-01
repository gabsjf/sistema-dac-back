# 6. API e segurança

API **REST** com **JSON**, rotas em `/api` e enums como texto (`"Available"`, `"Pending"`). Listagens paginadas devolvem `{ items, page, pageSize, totalCount, totalPages }`. O Swagger fica em `http://localhost:5154/swagger`.

## 6.1. Endpoints

🌐 público · 🔑 logado · 🧑 Adotante · 👥 Equipe · ⭐ SuperAdmin

| Rota | Acesso | Função |
|---|---|---|
| `POST /api/auth/register` · `login` | 🌐 | Cria conta / entra; devolve o token |
| `GET /api/auth/me` | 🔑 | Usuário logado |
| `GET /api/public/animals[/{id}]` | 🌐 | Catálogo (só disponíveis) |
| `GET /api/public/animals/summary` | 🌐 | Totais por situação para a página inicial |
| `GET /api/animals[/{id}]` | 👥 | Lista com busca, filtros e paginação |
| `POST /api/animals` · `PUT /api/animals/{id}` | 👥 | Cadastra / edita animal |
| `POST /api/animals/{id}/photo` | 👥 | Envia a foto (*multipart*) |
| `POST /api/adoptions` | 🧑 | Pede adoção |
| `GET /api/adoptions/mine` | 🧑 | Pedidos do próprio adotante |
| `GET /api/adoptions` | 👥 | Lista de pedidos |
| `GET /api/adoptions/{id}` | 🔑 | Detalhe (equipe ou o próprio adotante) |
| `POST /api/adoptions/{id}/approve` · `reject` · `undo-approval` | 👥 | Decide o pedido |
| `GET /api/dashboard` | 👥 | Indicadores do painel |
| `GET /api/users` · `PUT /api/users/{id}/role` | ⭐ | Lista pessoas / muda papel |
| `GET /uploads/animals/{arquivo}` | 🌐 | Fotos |

## 6.2. Erros

Todos seguem o padrão **ProblemDetails** (RFC 7807), e o campo `detail` pode ser exibido ao usuário.

| Código | Quando |
|---|---|
| 400 | Formato inválido ou campo obrigatório ausente |
| 401 | Sem login, token inválido ou credenciais erradas |
| 403 | Papel sem permissão |
| 404 | Recurso inexistente ou de outra pessoa |
| 409 | E-mail repetido ou pedido duplicado |
| 422 | Regra de negócio violada |
| 500 | Erro inesperado (mensagem genérica; detalhe só no log) |

## 6.3. Autenticação e permissões

O login confere a senha com o hash e emite um **JWT** de 8 horas com id, e-mail, nome e papel. O front o envia em toda chamada; a API valida o token e o papel em cada rota.

| Ação | Visitante | Adotante | Admin | SuperAdmin |
|---|:---:|:---:|:---:|:---:|
| Ver catálogo, criar conta e entrar | ✅ | ✅ | ✅ | ✅ |
| Pedir adoção | ❌ | ✅ | ❌ | ❌ |
| Ver pedidos | ❌ | só os seus | ✅ | ✅ |
| Decidir pedidos, gerir animais, ver painel | ❌ | ❌ | ✅ | ✅ |
| Mudar papéis | ❌ | ❌ | ❌ | ✅ |

## 6.4. Ameaças

| Ameaça | Tratamento | |
|---|---|:---:|
| Acesso indevido | Autorização por papel no servidor; adotante só lê os próprios pedidos | ✅ |
| Elevação de privilégio | Cadastro sempre cria Adotante e não aceita `role`; ninguém vira SuperAdmin | ✅ |
| Senhas expostas | Só hash PBKDF2 com sal | ✅ |
| SQL injection | EF Core com consultas parametrizadas | ✅ |
| XSS | Angular escapa o conteúdo; sem `innerHTML` com dado do usuário | ✅ |
| Upload malicioso | Limite de 5 MB, tipo pelo conteúdo, nome gerado pelo servidor | ✅ |
| Segredos no Git | `user-secrets`; API recusa chave JWT com menos de 32 caracteres | ✅ |
| Roubo do token | `sessionStorage` some ao fechar a aba, mas é legível por JS | 🟡 |
| Token sem renovação nem revogação | — | 🔵 |
| Força bruta no login | Sem limite de tentativas | 🔵 |
| LGPD | Há consentimento; falta política de privacidade e exclusão de dados | 🟡 |
