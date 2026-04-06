
# DIACDE

Front-end operacional para a área de negócio revisar grupos, termos e textos resultantes do pipeline de normalização.

## Stack

- Next.js App Router + TypeScript
- Tailwind CSS
- PostgreSQL acessado no lado servidor via `pg`
- API routes para registrar aprovações, reprovações e comentários

## Pré-requisitos

- Node.js 20+
- npm 10+
- PostgreSQL acessível a partir da máquina onde o app vai rodar
- As views/tabelas da Parte 3 já criadas no banco:
  - `vw_nlp_front_groups`
  - `vw_nlp_front_terms`
  - `vw_nlp_front_texts`
  - `nlp_review_group_state`
  - `nlp_review_term_state`
  - `nlp_review_text_state`

## Como subir do zero

### 1. Instalar dependências

```bash
npm install
```

### 2. Criar o arquivo de ambiente

Copie o arquivo de exemplo:

```bash
cp .env.example .env.local
```

Preencha as variáveis com o banco real:

```env
DB_HOST=...
DB_PORT=15432
DB_NAME=...
DB_USER=...
DB_PASSWORD=...
DB_SCHEMA=public
DB_SSL=false
```

### 3. Rodar localmente

```bash
npm run dev
```

Depois abra:

```text
http://localhost:3000
```

### 4. Rodando com Docker (Recomendado para Produção/Isolamento)

Certifique-se de que o Docker e o Docker Compose estão instalados. Com o arquivo `.env.local` já configurado, basta rodar:

```bash
docker-compose up -d --build
```

O projeto estará disponível em `http://localhost:3000`.

Para parar o contêiner:

```bash
docker-compose down
```

## Build de produção

```bash
npm run build
npm run start
```

## Estrutura do app

```text
app/
  dashboard/
  groups/
  terms/
  texts/
  api/review/
components/
lib/
```

## O que cada tela faz

### Dashboard
- visão geral dos números
- atalho para as filas principais

### Groups
- revisa coerência do grupo sugerido
- mostra score, canônico, decisão do LLM e explicação
- permite aprovar, reprovar ou marcar para ajuste

### Terms
- revisa canonização termo a termo
- muito útil para operação validar casos limítrofes

### Texts
- mostra impacto real no texto
- abre detalhe com comparação completa
- registra aprovação/reprovação e comentário

## Observações importantes

- O navegador **não acessa o PostgreSQL diretamente**.
- O acesso ao banco acontece no lado servidor do Next.js.
- As ações de revisão fazem `upsert` nas tabelas de estado humano, então você não perde os votos ao recarregar snapshots.

## Futuras melhorias recomendadas

- autenticação por usuário interno
- trilha de auditoria completa por revisão
- exportação CSV/XLSX a partir da interface
- dashboard com métricas por revisor e por coluna
- diff visual mais sofisticado para textos longos

