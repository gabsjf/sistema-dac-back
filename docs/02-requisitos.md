# 2. Requisitos

## 2.1. Requisitos funcionais (RF)

| ID | Requisito | Situação |
|---|---|---|
| RF-01 | Visitante cria conta (nome, e-mail, telefone opcional, senha); a conta nasce como Adotante | ✅ |
| RF-02 | Login com e-mail e senha, recebendo um token de acesso | ✅ |
| RF-03 | Cada funcionalidade restrita ao papel autorizado | ✅ |
| RF-04 | SuperAdmin lista pessoas, promove a Admin e devolve a Adotante | ✅ |
| RF-05 | Recuperar senha e verificar e-mail | 🟡 telas prontas, sem API (mock) |
| RF-06 | Dados isolados por ONG e tela de configurações | 🔵 |
| RF-07 | Equipe cadastra e edita animais (espécie, sexo, porte, idade, acolhimento, saúde básica) | ✅ |
| RF-08 | Equipe envia foto do animal (JPG ou PNG, até 5 MB) | ✅ |
| RF-09 | Equipe lista animais com busca, filtros e paginação | ✅ |
| RF-10 | Situação do animal (*Disponível*, *Em tratamento*, *Adotado*) com transições válidas | ✅ |
| RF-11 | Ficha do animal com histórico de saúde e de adoção | 🟡 ficha sem histórico |
| RF-12 | Registro de atendimentos de saúde e próximos cuidados | 🔵 |
| RF-13 | Catálogo público dos animais disponíveis, sem login | ✅ |
| RF-14 | Adotante pede adoção (telefone, moradia, rotina, mensagem, aceite dos termos) | ✅ |
| RF-15 | Adotante acompanha os próprios pedidos | ✅ |
| RF-16 | Equipe lista pedidos, aprova, recusa com motivo e desfaz aprovação | ✅ |
| RF-17 | Estados *recebida/em análise/concluída*, termo em PDF e registro da entrega | 🔵 |
| RF-18 | Painel com totais por situação, pedidos pendentes e gráfico de 6 meses | ✅ |
| RF-19 | Voluntários | 🔵 |
| RF-20 | Financeiro (entradas, saídas e saldo) | 🔵 |
| RF-21 | Relatórios com exportação CSV | 🔵 |
| RF-22 | Notificações em tempo real (SignalR) | 🔵 |
| RF-23 | Portal com voluntariado, doação via PIX e páginas institucionais | 🔵 |

**Resumo:** 13 implementados, 2 parciais e 8 planejados.

## 2.2. Requisitos não funcionais (RNF)

| ID | Requisito | Situação |
|---|---|---|
| RNF-01 | **Segurança:** senha só como hash PBKDF2; JWT de 8 h; autorização checada na API; segredos fora do Git | ✅ |
| RNF-02 | **Erros:** padrão ProblemDetails (RFC 7807), sem expor detalhes internos | ✅ |
| RNF-03 | **Privacidade:** consentimento no pedido de adoção | 🟡 falta política de privacidade |
| RNF-04 | **Manutenibilidade:** back-end em camadas, regras no domínio | ✅ |
| RNF-05 | **Testabilidade:** regras testáveis sem banco | ✅ |
| RNF-06 | **Desempenho:** listagens paginadas (máx. 50 itens) | ✅ |
| RNF-07 | **Integridade:** operações que mudam várias entidades gravadas juntas | ✅ |
| RNF-08 | **Usabilidade:** interface e mensagens de erro em português | ✅ |
| RNF-09 | **Disponibilidade:** ambiente público de demonstração | 🔵 |

## 2.3. Regras de negócio (RN)

| ID | Regra | Onde é garantida |
|---|---|---|
| RN-01 | Todo cadastro público cria um **Adotante** | `AuthService` |
| RN-02 | Existe um único **SuperAdmin**; ninguém é promovido a ele e o papel dele não muda | `User.ChangeRole` |
| RN-03 | Senha com 8+ caracteres; e-mail único, gravado em minúsculas | `AuthService`, `User` |
| RN-04 | Só o SuperAdmin muda papéis | `UsersController` |
| RN-05 | Nome obrigatório (até 80), descrição até 1000, idade de 0 a 360 meses | `Animal` |
| RN-06 | Data de acolhimento não pode ser futura | `Animal` |
| RN-07 | *Adotado* só é atingido aprovando uma adoção e só é desfeito desfazendo a aprovação | `Animal` |
| RN-08 | Foto JPG ou PNG, até 5 MB, tipo conferido pelo conteúdo; a anterior é apagada | `AnimalService` |
| RN-09 | Só animais *Disponíveis* aparecem no catálogo e recebem pedidos | `AnimalService`, `AdoptionRequest` |
| RN-10 | Pedido exige telefone, moradia, rotina e aceite dos termos | `AdoptionRequest` |
| RN-11 | Um adotante não tem dois pedidos em análise para o mesmo animal (409) | `AdoptionService` |
| RN-12 | Só a equipe decide, e um pedido só é decidido uma vez | `AdoptionRequest` |
| RN-13 | **Aprovar** torna o pedido *Aprovado* e o animal *Adotado* | `AdoptionRequest.Approve` |
| RN-14 | Aprovado um pedido, os outros do mesmo animal não podem ser aprovados | `Animal.MarkAsAdopted` |
| RN-15 | **Recusar** exige motivo (até 500) e mantém o animal disponível | `AdoptionRequest.Reject` |
| RN-16 | **Desfazer aprovação** volta o pedido a *Pendente* e o animal a *Disponível* | `AdoptionRequest.UndoApproval` |
| RN-17 | O adotante só vê os próprios pedidos (o de outro responde 404) | `AdoptionService` |
| RN-18 | Páginas começam em 1, com 10 itens por padrão e no máximo 50 | `Paging` |
