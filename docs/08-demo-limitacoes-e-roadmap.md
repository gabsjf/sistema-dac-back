# 8. Demo, limitações e roadmap

## 8.1. Roteiro de demonstração (~10 min)

Antes: banco, API e front no ar; uma janela logada como adotante e outra como admin.

| # | Perfil | O que mostrar | Ponto a destacar |
|---|---|---|---|
| 1 | Visitante | Página inicial e catálogo | Só aparecem animais disponíveis |
| 2 | Visitante | Criar conta | Todo cadastro é Adotante; senha guardada como hash |
| 3 | Adotante | Pedir adoção e repetir o pedido | Termos obrigatórios; o segundo pedido é barrado (409) |
| 4 | Adotante | Tentar abrir `/admin` | O guard redireciona e a API responderia 403 |
| 5 | Admin | Visão geral | Indicadores calculados pela API a partir do banco |
| 6 | Admin | Cadastrar animal com foto | Validação no formulário e no domínio |
| 7 | Admin | Aprovar o pedido e desfazer | Pedido e animal mudam juntos; o animal sai e volta ao catálogo |
| 8 | SuperAdmin | Gestão da equipe | Só ele promove; o papel dele não muda |
| 9 | Admin | Menu Saúde, Financeiro… | Áreas planejadas, marcadas como "Em desenvolvimento" |

Sem SignalR, o admin só vê um pedido novo ao clicar em *Atualizar*.

## 8.2. Limitações conhecidas

| Limitação | Como resolver |
|---|---|
| Sem tempo real: o painel não avisa novos pedidos | SignalR (8.3) |
| JWT de 8 h sem renovação nem revogação; sem limite de tentativas de login | *Refresh token*, cookie `httpOnly` e *rate limiting* |
| A tela de Adoções pede 100 itens, mas a API devolve no máximo 50 | Paginar a tela |
| Fotos em disco local | Armazenamento em nuvem (Blob/S3) |
| Atende uma só ONG | Entidade `Organization` e filtro por organização |
| Sem testes de integração, CI nem deploy | `WebApplicationFactory`, GitHub Actions e hospedagem |
| Busca não ignora acentos ("Joao" ≠ "João") | Extensão `unaccent` do PostgreSQL |
| Animal não pode ser excluído | Exclusão lógica (arquivar) |

## 8.3. Roadmap

1. **Notificações em tempo real (SignalR):** um *hub* `/hubs/notificacoes` no próprio monolito, autenticado por JWT e restrito à equipe. Depois de gravar um pedido, a API publica o evento `{ tipo, id, resumo }` e o painel atualiza o selo e a lista sem recarregar.
2. **Qualidade:** teste de desfazer aprovação, testes de integração e dos guards; corrigir o `app.spec.ts` do front.
3. **Ciclo completo da adoção:** estados *recebida/em análise/concluída*, termo em PDF e registro da entrega.
4. **Saúde e cuidados:** tabela de atendimentos por animal.
5. **CI e deploy** em ambiente público.
6. **Recuperar senha** (as telas já existem; falta a API e o envio de e-mail).
7. **Gestão e portal:** voluntários, financeiro, relatórios, doação via PIX.
8. **Várias ONGs:** isolamento de dados por organização.
