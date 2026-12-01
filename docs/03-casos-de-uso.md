# 3. Casos de uso

## 3.1. Diagrama

```mermaid
flowchart LR
    V([Visitante])
    A([Adotante])
    E([Equipe<br/>Admin e SuperAdmin])
    S([SuperAdmin])

    subgraph Sistema["Sistema Ampara"]
        UC01(UC-01 Criar conta)
        UC02(UC-02 Entrar)
        UC03(UC-03 Consultar catálogo)
        UC04(UC-04 Solicitar adoção)
        UC05(UC-05 Acompanhar pedidos)
        UC06(UC-06 Cadastrar e editar animal)
        UC07(UC-07 Analisar pedido)
        UC08(UC-08 Ver painel)
        UC09(UC-09 Gerenciar equipe)
    end

    V --- UC01
    V --- UC03
    A --- UC02
    A --- UC03
    A --- UC04
    A --- UC05
    E --- UC02
    E --- UC06
    E --- UC07
    E --- UC08
    S --- UC09
    S -. também é .-> E
```

| ID | Caso de uso | Ator | Requisitos |
|---|---|---|---|
| UC-01 | Criar conta | Visitante | RF-01 |
| UC-02 | Entrar | Todos | RF-02, RF-03 |
| UC-03 | Consultar catálogo | Visitante, Adotante | RF-13 |
| UC-04 | Solicitar adoção | Adotante | RF-14 |
| UC-05 | Acompanhar os próprios pedidos | Adotante | RF-15 |
| UC-06 | Cadastrar e editar animal (com foto) | Equipe | RF-07 a RF-10 |
| UC-07 | Analisar pedido (aprovar, recusar, desfazer) | Equipe | RF-16 |
| UC-08 | Ver o painel de indicadores | Equipe | RF-18 |
| UC-09 | Promover e rebaixar integrantes | SuperAdmin | RF-04 |

Todos estão ✅ implementados.

## 3.2. UC-04 — Solicitar adoção

**Pré-condição:** adotante logado e animal *Disponível*. **Pós-condição:** pedido *Pendente* ligado ao adotante e ao animal.

1. O adotante abre a ficha do animal e clica em "Quero adotar".
2. Informa telefone, moradia, rotina e mensagem, e aceita os termos.
3. O sistema valida e cria o pedido, que aparece em "Minhas solicitações".

| Exceção | Resposta |
|---|---|
| Sem login, ou usuário da equipe | Redireciona para o login ou para o painel |
| Campo obrigatório vazio ou termos não aceitos | Erro de validação (RN-10) |
| Animal deixou de estar disponível | 422 (RN-09) |
| Já há pedido em análise para o mesmo animal | 409 (RN-11) |

## 3.3. UC-07 — Analisar pedido

**Pré-condição:** pedido *Pendente*.

1. A equipe abre "Adoções" e escolhe um pedido.
2. **Aprovar:** pedido *Aprovado* e animal *Adotado*, na mesma gravação.
3. **Recusar:** pedido *Recusado*, com motivo obrigatório; o animal segue *Disponível*.
4. **Desfazer aprovação** (em pedido aprovado): pedido volta a *Pendente* e animal a *Disponível*.

| Exceção | Resposta |
|---|---|
| Pedido já decidido | 422 (RN-12) |
| Outro pedido do mesmo animal já aprovado | 422 (RN-14) |
| Recusa sem motivo | Erro de validação (RN-15) |
