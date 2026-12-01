# Ampara — Documentação do projeto

Documentação do **Ampara**, sistema de gestão e adoção animal da ONG **Patas do Bem**. Como executar o projeto está no [README da raiz](../README.md); aqui ficam o **o quê** e o **porquê**.

Versão 1.1 · 01/12/2026 · base: branch `main` do repositório `sistema-dac-back`.

| # | Documento | Conteúdo |
|---|---|---|
| 1 | [Visão e escopo](01-visao-e-escopo.md) | Problema, atores e escopo |
| 2 | [Requisitos](02-requisitos.md) | RF, RNF e regras de negócio |
| 3 | [Casos de uso](03-casos-de-uso.md) | Quem faz o quê |
| 4 | [Modelagem](04-modelagem.md) | Banco, classes, estados e sequência |
| 5 | [Arquitetura](05-arquitetura.md) | Camadas e decisões |
| 6 | [API e segurança](06-api-e-seguranca.md) | Endpoints, permissões e ameaças |
| 7 | [Testes](07-testes.md) | Cobertura e lacunas |
| 8 | [Demo, limitações e roadmap](08-demo-limitacoes-e-roadmap.md) | Apresentação e próximos passos |

**Legenda de situação** (verificada no código): ✅ implementado · 🟡 parcial · 🔵 planejado.

**Diagramas** em [Mermaid](https://mermaid.js.org/), dentro dos `.md` (o GitHub os exibe).

**PDF:** na pasta `docs`, `node _build/gerar-pdf.mjs --completo` gera `Ampara-Documentacao.pdf` e um PDF por capítulo em `pdf/` (precisa de Node.js, Chrome e internet).

**Equipe:** Gabriel (gerenciamento), Heitor (back-end), Lucas (banco de dados), Pedro (front-end), Guilherme (protótipo e front-end) e Glauber (testes).
