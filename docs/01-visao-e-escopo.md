# 1. Visão e escopo

## 1.1. Problema e objetivo

A ONG **Patas do Bem** acolhe animais e procura famílias para adotá-los. Sem sistema, o controle fica espalhado em planilhas e mensagens.

O **Ampara** centraliza esse trabalho: o público conhece os animais e pede a adoção pela internet; a equipe cadastra os animais, decide os pedidos e acompanha indicadores, com cada ação restrita a quem tem permissão.

## 1.2. Atores

| Ator | Descrição |
|---|---|
| **Visitante** | Qualquer pessoa, sem conta. Vê o catálogo. |
| **Adotante** | Cria a própria conta e pede adoções. |
| **Admin** | Integrante da equipe, promovido pelo SuperAdmin. |
| **SuperAdmin** | Responsável pela ONG. Existe um só, criado pelo *seed*. |

## 1.3. Escopo

| | Itens |
|---|---|
| ✅ **Entregue (MVP)** | Cadastro, login e papéis · catálogo público · cadastro de animais com foto · pedido, aprovação, recusa e desfazer aprovação · painel com indicadores · gestão da equipe |
| 🔵 **Planejado** | Notificações em tempo real (SignalR) · termo de adoção em PDF e registro da entrega · saúde e cuidados · recuperar senha · voluntários, financeiro e relatórios · doação e páginas institucionais · várias ONGs · deploy |
| ⚪ **Fora do escopo** | App móvel · pagamentos reais · integração com sistemas externos |

## 1.4. Premissas

- Trabalho acadêmico de seis pessoas, com **.NET 10**, **PostgreSQL** e **Angular**.
- Atende **uma única ONG** e roda localmente (`localhost`).
- As fotos dos animais ficam no disco do servidor da API.
