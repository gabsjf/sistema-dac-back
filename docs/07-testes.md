# 7. Testes

## 7.1. Situação atual

| Nível | Ferramenta | Situação (01/12/2026) |
|---|---|---|
| Unidade do back-end (domínio, serviços, segurança, erros) | xUnit | ✅ 65 testes, todos passando, sem banco, em ~1 s |
| Unidade do front-end | Vitest | 🟡 7 testes: 6 passam (Início e Catálogo); o `app.spec.ts` padrão do Angular falha porque procura o texto "Hello" |
| Integração da API e ponta a ponta | — | 🔵 não existe |
| Aceitação manual | Navegador | ✅ roteiro na seção 7.3 |

```bash
dotnet test                  # na pasta ampara-api
npx ng test --watch=false    # na pasta ampara-front
```

## 7.2. Cobertura do back-end

| Camada | Testes | O que cobrem |
|---|---:|---|
| Domínio (`Animal`, `AdoptionRequest`, `User`) | 25 | RN-02, RN-05 a RN-07, RN-09, RN-10, RN-12 a RN-15 |
| Aplicação (Auth, Animal, Adoption, Dashboard, User) | 31 | RN-01, RN-03, RN-08, RN-11, RN-17, RN-18, painel, resumo público e gestão da equipe |
| Infraestrutura e API | 4 | JWT, hash de senha e conversão de exceções em HTTP |

São 60 métodos de teste; alguns rodam com vários dados, totalizando 65 execuções.

**Lacunas:** desfazer aprovação (RN-16) sem teste automatizado · nenhum teste de autorização por rota nem contra PostgreSQL real · guards e interceptor do front sem teste.

## 7.3. Roteiro de aceitação

Contas de demonstração: `admin@ampara.local` (SuperAdmin) e `adotante@ampara.local`.

| ID | Perfil | Ação | Resultado esperado |
|---|---|---|---|
| CT-01 | Visitante | Abrir o catálogo | Só animais *Disponíveis* |
| CT-02 | Visitante | Cadastrar-se com senha de 7 caracteres ou e-mail repetido | Erro de validação ou de conflito |
| CT-03 | Visitante | Cadastrar-se corretamente | Conta de Adotante, já logada |
| CT-04 | Adotante | Pedir adoção sem aceitar os termos | Erro de validação |
| CT-05 | Adotante | Pedir adoção e depois repetir o pedido | Primeiro aparece em "Minhas solicitações"; o segundo é barrado |
| CT-06 | Adotante | Abrir `/admin/visao-geral` | Redirecionado para o início |
| CT-07 | Admin | Cadastrar animal com foto | Aparece na lista; indicadores atualizados |
| CT-08 | Admin | Editar um animal *Adotado* | Campo de situação bloqueado |
| CT-09 | Admin | Aprovar um pedido e depois outro do mesmo animal | Animal *Adotado* e fora do catálogo; o segundo é barrado |
| CT-10 | Admin | Recusar sem motivo | Erro: motivo obrigatório |
| CT-11 | Admin | Desfazer uma aprovação | Pedido em análise e animal *Disponível* |
| CT-12 | Admin | Abrir `/admin/equipe` | Redirecionado (só SuperAdmin) |
| CT-13 | SuperAdmin | Promover um adotante a Admin | A pessoa passa a acessar o painel |
