# 5. Arquitetura

## 5.1. Visão geral

Visitante, adotante e equipe usam o sistema pelo navegador. Não há integração com sistemas externos.

```mermaid
flowchart LR
    nav["<b>Navegador</b><br/>Angular 22 (SPA)"]
    api["<b>API</b><br/>ASP.NET Core (.NET 10)<br/>:5154"]
    db[("<b>PostgreSQL</b><br/>:5432")]
    up[/"<b>uploads/</b><br/>fotos (disco local)"/]

    nav -->|"REST + JSON<br/>JWT no cabeçalho"| api
    api -->|EF Core + Npgsql| db
    api -->|grava e serve| up
```

Em desenvolvimento, o `ng serve` (porta 4200) encaminha `/api` e `/uploads` para a API por *proxy*.

## 5.2. Back-end: monolito em camadas

*Clean Architecture* com DDD simplificado: as dependências apontam para dentro, e o domínio não conhece banco nem HTTP. Por isso as regras são testadas sem banco.

| Camada | Contém | Depende de |
|---|---|---|
| **Domain** | Entidades com as regras, enums, contratos de repositório | Nada |
| **Application** | Um *service* por funcionalidade e os DTOs | Domain |
| **Infrastructure** | EF Core, migrations, seed, JWT, hash de senha, fotos | Application, Domain |
| **Api** | Controllers finos e tratamento global de erros | Application |

## 5.3. Front-end

Componentes *standalone* com *lazy loading*, estado em *signals* (sem biblioteca externa), formulários *template-driven*, um *interceptor* que anexa o JWT e *guards* por papel. A sessão fica no `sessionStorage`.

| Rotas | Acesso |
|---|---|
| `/` (institucional), `/animais` (catálogo), `/animais/:id`, `/entrar`, `/registrar`, `/esqueci-senha`, `/redefinir-senha` | Público |
| `/animais/:id/adotar`, `/minhas-solicitacoes` | Adotante |
| `/admin/visao-geral`, `/admin/animais`, `/admin/adocoes` | Equipe |
| `/admin/equipe` | SuperAdmin |
| `/admin/saude`, `financeiro`, `voluntarios`, `relatorios`, `configuracoes` | Equipe ("Em desenvolvimento") |

Os guards só redirecionam; **a segurança está na API**.

## 5.4. Decisões

| Decisão | Motivo e consequência |
|---|---|
| Monolito em camadas, e não microsserviços | Equipe pequena e prazo curto; implantação simples e fronteiras claras para separar depois |
| Regras de negócio nas entidades | Impossível, por exemplo, aprovar duas vezes; testável sem banco |
| PostgreSQL com EF Core e migrations | Consultas parametrizadas e esquema reproduzível |
| JWT de 8 h com o papel no token | API sem sessão no servidor; em troca, não há renovação nem revogação |
| `PasswordHasher` do ASP.NET Core (PBKDF2) | Algoritmo padrão, sem as tabelas extras do Identity |
| Erros como ProblemDetails | O front mostra o `detail` ao usuário; erros internos não vazam |
| Segredos no `user-secrets` | Nada sensível no Git; a API não sobe com chave JWT fraca |
| 🔵 SignalR no próprio monolito | Planejado para avisar a equipe de novos pedidos (ver [roadmap](08-demo-limitacoes-e-roadmap.md)) |
