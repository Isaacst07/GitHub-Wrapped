# GitHub Wrapped — Plano de Implementação

> **Execução:** nativa, nesta mesma sessão, uma etapa por vez — rodar, testar e commitar ao fim de cada uma. Sem subagentes (prazo é hoje).

**Objetivo:** app Next.js 16 + Supabase que gera uma retrospectiva estilo Spotify Wrapped a partir da atividade pública de um usuário do GitHub, com link público, reações e ranking.

**Arquitetura:** App Router, tudo em Server Components exceto player/reações/formulário (`'use client'`); dados do GitHub buscados em `lib/github.ts` com `'use cache'`; métricas calculadas uma vez em `gerarWrapped` e persistidas como `jsonb` no Supabase; telas leem do banco, não do GitHub.

**Stack:** Next.js 16 (App Router, TS, Cache Components), Tailwind CSS, Supabase (`@supabase/supabase-js`), Vitest (só para `lib/metrics.ts`), Vercel.

**Spec:** `atividade-github-wrapped.md` (raiz deste diretório).

## Restrições globais

- `GITHUB_TOKEN` e a chave secreta do Supabase só no servidor, nunca `NEXT_PUBLIC_*`, nunca lidas em Client Component.
- Toda busca de dados (GitHub + Supabase) em Server Components ou Server Actions; `'use client'` só no player, nas reações e no formulário da Home.
- Métricas calculadas uma vez em `gerarWrapped`, guardadas em `wrapped.data` (jsonb); as telas leem do banco.
- README final precisa de uma tabela requisito → arquivo(s) para os 10 recursos.
- Cada etapa termina com commit.

## Foco de revisão

- Usuário GitHub inexistente → `notFound()` + `not-found.tsx` (não deixar o erro genérico aparecer).
- Rate limit do GitHub estourado (403/429) → cair em `error.tsx` com "Tentar de novo", não quebrar a build.
- Usuário sem repositórios ou sem linguagem definida → telas de Linguagens/Destaque não podem quebrar com lista vazia.
- Reação duplicada/rápida (double submit) → `useActionState` com estado pendente evita múltiplos envios.
- `username`/`tela` inválidos na URL (ex. tela que não existe) → tratar como 404, não 500.

---

## Etapa 0 — Scaffold do projeto e infraestrutura

**Arquivos:** projeto Next.js completo, `.env.local` (gitignorado), `.gitignore`, `supabase/schema.sql`, repo git apontando para `https://github.com/Isaacst07/GitHub-Wrapped.git`.

- [ ] Rodar `npx create-next-app@latest` neste diretório (TS, Tailwind, App Router, sem `src/`).
- [ ] `git init`, `git remote add origin https://github.com/Isaacst07/GitHub-Wrapped.git`.
- [ ] Instalar `@supabase/supabase-js`.
- [ ] Criar `.env.local` com `GITHUB_TOKEN` (opcional), `SUPABASE_URL`, `SUPABASE_SECRET_KEY` — confirmar que está no `.gitignore`.
- [ ] Criar `supabase/schema.sql` com o script do enunciado (tabelas `wrapped`/`reactions`, RLS, `increment_views`).
- [ ] Pedir para o usuário rodar o `schema.sql` no SQL Editor do Supabase (não dá para eu rodar DDL remotamente só com a chave de API).
- [x] `npm run dev` e confirmar página padrão abrindo.
- [x] Commit: "chore: scaffold do projeto Next.js + Supabase".

**Aprendizado:** `create-next-app` não aceita diretório com nome contendo espaços/maiúsculas (regra de nome de pacote npm) — scaffoldei numa pasta temporária e movi os arquivos para a raiz. `cacheComponents: true` já vem ligado em `next.config.ts` por padrão no Next 16, confirmando a tabela do enunciado.

## Etapa 1 — Busca de Dados (`lib/`)

**Produz:** `getGithubUser`, `getGithubRepos`, `getGithubEvents` (`lib/github.ts`); `calcularMetricas(user, repos, events)` (`lib/metrics.ts`, puro, testável); `supabaseServer()` (`lib/supabase.ts`).

- [ ] Instalar Vitest; configurar `npm test`.
- [ ] Escrever testes de `calcularMetricas`: linguagens top 5, repositório com mais estrelas, total de estrelas, dia/faixa de horário mais ativo, caso de repos/eventos vazios.
- [ ] Rodar testes, confirmar falha (`calcularMetricas` não existe).
- [ ] Implementar `lib/github.ts` (fetch com header `Authorization` se houver token; trata 404 retornando `null`, 403/429 lançando erro) e `lib/metrics.ts`.
- [ ] Implementar `lib/supabase.ts` (client server-side com a chave secreta, sem depender de cookies).
- [x] Rodar testes, confirmar passam.
- [x] Commit: "feat: busca de dados do GitHub e cálculo de métricas".

**Aprendizado:** `cacheLife` já é estável em `next/cache` (não precisa de `unstable_` prefixo) e só pode ser chamado dentro de uma função marcada com `'use cache'` — por isso cada chamada ao GitHub vira sua própria função cacheável em `lib/github.ts`, em vez de cachear o módulo inteiro.

## Etapa 2 — Server Actions (`lib/actions.ts`)

**Consome:** funções da Etapa 1.
**Produz:** `gerarWrapped(formData)` e `reagir(prevState, formData)`.

- [ ] Implementar `gerarWrapped`: valida `username`, busca GitHub, calcula métricas, `upsert` em `wrapped` (username+year), redireciona para `/[usuario]`.
- [ ] Implementar `reagir`: valida `kind` (fogo/palmas/uau), insere em `reactions`, chama `updateTag('wrapped-' + usuario)`.
- [ ] Testar manualmente via uma rota provisória ou pela Home (ligar na Etapa 3).
- [ ] Commit: "feat: server actions gerarWrapped e reagir".

## Etapa 3 — Sistema de Roteamento

**Produz:** árvore de rotas completa (estáticas, dinâmicas, route group, intercepting route).

- [ ] Criar `app/(site)/page.tsx` (Home), `app/(site)/ranking/page.tsx`.
- [ ] Criar `app/(site)/[usuario]/page.tsx` (Capa), `not-found.tsx`.
- [ ] Criar `app/(site)/[usuario]/compartilhar/page.tsx` (página completa) e `app/(site)/[usuario]/@modal/default.tsx` + `@modal/(.)compartilhar/page.tsx` (modal via intercepting route).
- [ ] Criar `app/(site)/[usuario]/[tela]/page.tsx`.
- [ ] Ligar formulário da Home à `gerarWrapped`.
- [ ] `npm run dev`: confirmar `/`, `/ranking`, `/[usuario]`, `/[usuario]/[tela]`, `/[usuario]/compartilhar` (modal ao navegar via `Link`, página cheia ao acessar direto).
- [ ] Commit: "feat: roteamento completo com route group e intercepting route".

## Etapa 4 — Sistema de Layouts

**Produz:** `app/layout.tsx` (raiz), `app/(site)/[usuario]/[tela]/layout.tsx` (player).

- [ ] `app/layout.tsx`: `metadata` (title/description) + `next/font`.
- [ ] `[tela]/layout.tsx`: recebe `children`, renderiza barra de progresso fixa + navegação; confirmar que não remonta ao trocar de tela (estado local sobrevive).
- [ ] Commit: "feat: layout raiz e layout do player".

## Etapa 5 — Server Components × Client Components

**Produz:** `components/Player.tsx`, `components/Reacoes.tsx`, `components/FormularioHome.tsx` (todos `'use client'`); resto permanece Server Component.

- [ ] Extrair qualquer estado/efeito das páginas para esses três componentes client.
- [ ] Conferir que nenhum outro arquivo tem `'use client'` e que nenhuma chamada a `lib/github.ts`/`lib/supabase.ts` acontece fora de Server Component/Action.
- [ ] Commit: "refactor: isola client components no player, reações e formulário".

## Etapa 6 — Sistema de Navegação

**Consome:** `components/Player.tsx`.

- [ ] `<Link>` entre Capa → primeira tela → telas seguintes → Resumo.
- [ ] No Player: `useRouter().push` para avanço automático (a cada N segundos) e para as setas do teclado (`ArrowRight`/`ArrowLeft`), com `useEffect` + `addEventListener`.
- [ ] Testar manualmente: clique, setas, avanço automático.
- [ ] Commit: "feat: navegação entre telas com Link, teclado e avanço automático".

## Etapa 7 — Loading e Streaming

**Produz:** `[tela]/loading.tsx`; `<Suspense>` na Home e no Ranking.

- [ ] `loading.tsx` simples (skeleton) nas telas da retrospectiva.
- [ ] Na Home: envolver "lista dos Wrappeds mais vistos" num `<Suspense>` próprio.
- [ ] No Ranking: dois `<Suspense>` independentes (mais vistos / mais reagidos), cada um com seu próprio fetch.
- [ ] Confirmar no dev tools (throttle de rede) que cada Suspense streama independente.
- [ ] Commit: "feat: loading states e streaming com Suspense".

## Etapa 8 — Tratamento de Erros

**Produz:** `[usuario]/not-found.tsx`, `[tela]/error.tsx`.

- [ ] `not-found.tsx`: mensagem amigável para usuário inexistente (acionado por `notFound()` em `gerarWrapped`/na Capa quando não achar no banco).
- [ ] `error.tsx` no segmento `[tela]`: recebe `error`/`reset`, botão "Tentar de novo" chamando `reset()`; cobre falha do GitHub (403/429) e do Supabase.
- [ ] Testar: usuário inexistente → 404; simular erro (ex. username vazio/gigante) → `error.tsx`.
- [ ] Commit: "feat: tratamento de erros com notFound e error boundary".

## Etapa 9 — Sistema de Cache

**Consome:** `lib/github.ts`, ranking.

- [ ] Marcar `getGithubUser`/`getGithubRepos`/`getGithubEvents` com `'use cache'` + `cacheLife('hours')`.
- [ ] Marcar a query de ranking com `'use cache'` + `cacheTag('ranking')`.
- [ ] Marcar o fetch do wrapped salvo com `cacheTag('wrapped-' + usuario)`.
- [ ] Em `reagir` e no botão "Atualizar", chamar `updateTag('wrapped-' + usuario)` (e `updateTag('ranking')` quando mudar views/reações).
- [ ] Commit: "feat: cache com use cache, cacheLife e cacheTag".

## Etapa 10 — API Routes

**Produz:** `app/api/wrapped/[usuario]/route.ts` (GET), `app/api/wrapped/[usuario]/view/route.ts` (POST).

- [ ] GET: busca no Supabase, 404 (`NextResponse.json(..., {status:404})`) se não existir, senão devolve o `data` salvo.
- [ ] POST: chama a RPC `increment_views`, registra visualização; ligar no botão/efeito de abrir uma Capa.
- [ ] Testar com `curl`/fetch manual: usuário existente, inexistente, incrementar view duas vezes.
- [ ] Commit: "feat: API routes GET e POST de wrapped".

## Etapa 11 — Funcionalidades restantes (Reações, Atualizar, Ranking)

- [ ] Ligar `components/Reacoes.tsx` (`useActionState` + `reagir`) na tela Resumo; contagem por tipo exibida ali.
- [ ] Botão "Atualizar" na Capa/Resumo chamando uma Server Action que repete a lógica de `gerarWrapped` para o mesmo usuário/ano e dá `updateTag`.
- [ ] Página `/ranking`: lista mais vistos (`views desc`) e mais reagidos (contagem de `reactions` por `wrapped_id`).
- [ ] Commit: "feat: reações, atualizar e ranking completos".

## Etapa 12 — README e script do banco

- [ ] Finalizar `supabase/schema.sql` (igual ao rodado no Supabase).
- [ ] `README.md`: como rodar localmente, variáveis de ambiente, tabela requisito → arquivo(s) para os 10 recursos.
- [ ] Commit: "docs: README e schema final".

## Etapa 13 — Deploy

- [ ] `vercel link` / `vercel --prod` (login do usuário necessário — CLI interativo).
- [ ] Configurar env vars na Vercel (`GITHUB_TOKEN`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`).
- [ ] Confirmar URL pública funcionando ponta a ponta.
- [ ] Commit (se houver ajuste pós-deploy): "fix: ajustes de deploy".

## Etapa 14 — Roteiro do vídeo

- [ ] Entregar roteiro curto (3–5 min) seguindo o roteiro sugerido no enunciado, adaptado ao que foi realmente vivido no projeto.
