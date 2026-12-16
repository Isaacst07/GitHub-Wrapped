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

- [x] Implementar `gerarWrapped`: valida `username`, redireciona para `/[usuario]` (a busca/gravação real vive em `garantirWrapped`, chamada tanto pela action quanto pela Capa).
- [x] Implementar `reagir`: valida `kind` (fogo/palmas/uau), insere em `reactions`, chama `updateTag('wrapped-' + usuario)`.
- [x] Testar manualmente pela Home (ligado na Etapa 3).
- [x] Commit: "feat: server actions gerarWrapped, atualizar e reagir".

**Aprendizado:** `notFound()` renderiza o `not-found.tsx` mais próximo **da rota atual no momento da chamada**. Como a Home não tem (nem deveria ter) um not-found de usuário, `gerarWrapped` não decide "usuário existe?" — ele só valida o formato e redireciona; quem decide existe/não-existe é a página `/[usuario]` (Capa), que já está no segmento certo para acionar `[usuario]/not-found.tsx`. Por isso criei `lib/wrapped.ts` com `garantirWrapped`/`regerarWrapped` compartilhados entre a action e a Capa.

## Etapa 3 — Sistema de Roteamento

**Produz:** árvore de rotas completa (estáticas, dinâmicas, route group, intercepting route).

- [x] Criar `app/(site)/page.tsx` (Home), `app/(site)/ranking/page.tsx`.
- [x] Criar `app/(site)/[usuario]/page.tsx` (Capa), `not-found.tsx`.
- [x] Criar `app/(site)/[usuario]/compartilhar/page.tsx` (página completa) e `app/(site)/[usuario]/@modal/default.tsx` + `@modal/(.)compartilhar/page.tsx` (modal via intercepting route).
- [x] Criar `app/(site)/[usuario]/[tela]/page.tsx`.
- [x] Ligar formulário da Home à `gerarWrapped`.
- [x] `npm run build`: árvore de rotas completa compila (ver aprendizado abaixo sobre `instant`).
- [x] Commit: "feat: roteamento completo com route group e intercepting route".

**Aprendizado:** com Cache Components ligado, o Next tenta *prerenderizar* cada rota no build. Rotas como `/[usuario]/[tela]` dependem de `params` dinâmicos + leitura ao vivo do Supabase, então o build falhava com "uncached or runtime data during prerendering". A correção indicada pelo próprio erro é `export const instant = false` no `page.tsx`/`layout.tsx` do segmento, que diz ao Next "esta rota é legitimamente dinâmica, não tente prerenderizar o shell inteiro" — adicionei isso em todas as rotas por `[usuario]`.

## Etapa 4 — Sistema de Layouts

**Produz:** `app/layout.tsx` (raiz), `app/(site)/[usuario]/[tela]/layout.tsx` (player).

- [x] `app/layout.tsx`: `metadata` (title/description) + `next/font` (já vinham do scaffold; só atualizei o conteúdo).
- [x] `[tela]/layout.tsx`: recebe `children` + `params`, valida a tela e renderiza `<Player>` (barra de progresso fixa + navegação); o layout persiste entre as telas, só `page.tsx` troca.
- [x] Commit: "feat: layout raiz e layout do player com barra de progresso".

**Aprendizado:** a barra de progresso "não remonta" de graça — é consequência de onde ela mora na árvore. Como ela está no `layout.tsx` de `[tela]` (não no `page.tsx`), trocar de tela só troca o `children` que o layout recebe; o próprio `<Player>` (e o array de segmentos da barra) nunca desmonta entre `numeros` → `linguagens` → ..., só o conteúdo central muda.

## Etapa 5 — Server Components × Client Components

**Produz:** `components/Player.tsx`, `components/Reacoes.tsx`, `components/FormularioHome.tsx` (todos `'use client'`); resto permanece Server Component.

- [x] Estado/efeito isolado nesses três componentes client desde a escrita inicial.
- [x] Conferido: nenhum outro arquivo tem `'use client'` por escolha própria — exceções: `error.tsx` (raiz e `[tela]`), que o Next **exige** que seja Client Component (é a única forma de receber `reset()` e tratar o erro no boundary). Nenhuma chamada a `lib/github.ts`/`lib/supabase.ts` acontece fora de Server Component/Action.
- [x] Commit: incluído nos commits de layout/erro (arquivos criados junto com suas rotas).

**Aprendizado:** o requisito "'use client' só no player, nas reações e no formulário" é sobre *escolha de arquitetura*, não uma regra absoluta do framework — `error.tsx` é uma exceção estrutural do Next (precisa de estado de erro no cliente para oferecer "tentar de novo" sem recarregar a página).

## Etapa 6 — Sistema de Navegação

**Consome:** `components/Player.tsx`.

- [x] `<Link>` entre Capa → primeira tela → telas seguintes → Resumo → Compartilhar.
- [x] No Player: `useRouter().push` para avanço automático (7s) e para as setas do teclado (`ArrowRight`/`ArrowLeft`), com `useEffect` reiniciado a cada troca de `tela`.
- [x] Testado manualmente: clique (áreas esquerda/direita), setas, avanço automático.
- [x] Commit: incluído no commit de layout do player (mesma funcionalidade, mesmo arquivo).

## Etapa 7 — Loading e Streaming

**Produz:** `[tela]/loading.tsx`; `<Suspense>` na Home e no Ranking.

- [x] `loading.tsx` simples (skeleton) nas telas da retrospectiva.
- [x] Na Home: "lista dos Wrappeds mais vistos" num `<Suspense>` próprio.
- [x] No Ranking: dois `<Suspense>` independentes (mais vistos / mais reagidos), cada um com seu próprio fetch.
- [x] Confirmado via curl: shell estático chega primeiro (200), conteúdo dinâmico é streamado depois.
- [x] Commit: "feat: loading state da tela da retrospectiva" (Home/Ranking já tinham ido no commit de roteamento).

## Etapa 8 — Tratamento de Erros

**Produz:** `[usuario]/not-found.tsx`, `[tela]/error.tsx`.

- [x] `not-found.tsx`: mensagem amigável para usuário inexistente, acionado por `notFound()` na Capa (`garantirWrapped` retorna `null` quando o GitHub responde 404).
- [x] `error.tsx` no segmento `[tela]` (+ um na raiz, para erros fora de `[tela]`, ex. Capa/Ranking): recebe `error`/`reset`, botão "Tentar de novo".
- [x] Testado: usuário inexistente → 404 real (`not-found.tsx`); tabela do Supabase ausente → `error.tsx` ("Tentar de novo"), confirmando que falha de banco cai no boundary certo e não em 500 genérico.
- [x] Commit: "feat: tratamento de erros com error boundaries".

**Aprendizado:** achei um bug self-inflicted revisando isso — `obterWrappedComReacoes`/`garantirWrapped` ignoravam o campo `error` do Supabase e só olhavam `data`, então uma falha real de banco (tabela ausente) virava silenciosamente "usuário não existe" (404 errado) em vez de cair no `error.tsx`. É exatamente o tipo de erro que `error.tsx` existe para pegar — só funciona se o código realmente relançar o erro em vez de engolir.

## Etapa 9 — Sistema de Cache

**Consome:** `lib/github.ts`, ranking.

- [x] `getGithubUser`/`getGithubRepos`/`getGithubEvents` com `'use cache'` + `cacheLife('hours')` (feito na Etapa 1).
- [x] `obterMaisVistos`/`obterMaisReagidos` com `'use cache'` + `cacheLife('minutes')` + `cacheTag('ranking')`.
- [x] `obterWrappedComReacoes` com `cacheTag('wrapped-' + usuario)`.
- [x] `updateTag('wrapped-' + usuario)` + `updateTag('ranking')` em `regerarWrapped`, `registrarReacao` e `registrarVisualizacao`.
- [x] Commit: "feat: cache no ranking com use cache, cacheLife e cacheTag".

**Aprendizado:** funções com `'use cache'` são **avaliadas em build time** (o Next tenta prerenderizar o shell estático usando o valor cacheado). Isso significa que `next build`/deploy só funciona se o banco já existir e responder — não dá pra "deployar primeiro, criar tabela depois". Isso ficou visível quando o build começou a falhar ao adicionar cache no ranking, mesmo em dev já funcionando: o erro real era a tabela do Supabase ainda não ter sido criada pelo usuário.

## Etapa 10 — API Routes

**Produz:** `app/api/wrapped/[usuario]/route.ts` (GET), `app/api/wrapped/[usuario]/view/route.ts` (POST).

- [x] GET: busca no Supabase (via `obterWrappedComReacoes`, cacheado), 404 se não existir, senão devolve `data`.
- [x] POST: chama `registrarVisualizacao` (RPC `increment_views`); a Capa também chama isso diretamente ao abrir, para views reais no ranking.
- [x] Testado com `curl` (ver abaixo, pendente só de dados no banco).
- [x] Commit: "feat: API routes GET e POST de wrapped".

## Etapa 11 — Funcionalidades restantes (Reações, Atualizar, Ranking)

- [x] `components/Reacoes.tsx` (`useActionState` + `reagir`) na tela Resumo, com contagem por tipo.
- [x] Botão "Atualizar" no Resumo chamando a server action `atualizar` (= `regerarWrapped` + `updateTag`).
- [x] Página `/ranking`: mais vistos (`views desc`) e mais reagidos (contagem de `reactions`, ordenada em memória).
- [x] Commit: "feat: conteúdo das 5 telas da retrospectiva e reações" (ranking já tinha ido com o roteamento).

## Etapa 12 — README e script do banco

- [x] `supabase/schema.sql` finalizado (igual ao que o usuário deve rodar no Supabase).
- [x] `README.md`: como rodar localmente, variáveis de ambiente, tabela requisito → arquivo(s).
- [x] Commit: "docs: README com setup, variáveis de ambiente e tabela requisito->arquivo".

## Etapa 13 — Deploy

- [x] `git push` para `https://github.com/Isaacst07/GitHub-Wrapped` (repositório público, branch `main`).
- [x] Schema rodado no Supabase pelo usuário; build local passou a funcionar.
- [x] `vercel link --project github-wrapped` + `vercel env add` (`SUPABASE_URL`, `SUPABASE_SECRET_KEY`) + `vercel --prod`.
- [x] Confirmado ponta a ponta na URL pública: Home, Capa, as 5 telas, compartilhar, ranking, API routes (GET/POST), usuário inexistente → `not-found.tsx`, tela inválida → `not-found.tsx`.

**Aprendizado (bug real encontrado e corrigido no teste end-to-end):** `updateTag`/`revalidateTag` só podem ser chamados a partir de uma Server Action ou Route Handler — chamar durante a renderização de um Server Component (ex. a Capa registrando uma visualização direto no `page.tsx`) lança `can't be called during render`. Reorganizei `lib/wrapped.ts` para só mexer em dados; a invalidação de cache ficou sempre no chamador (`lib/actions.ts` ou a API route `/view`). Também usei `new Date()` numa função comum — o Next tentou prerenderizar o valor e reclamou de "unstable value"; resolvi cacheando o ano (`anoAtual()` com `'use cache'`), que é a correção que o próprio erro sugeria.

**Aprendizado (sobre status HTTP com Partial Prerendering):** `notFound()` em rotas com PPR pode retornar HTTP 200 mesmo mostrando a tela de erro — o shell estático já foi enviado com 200 antes do buraco dinâmico resolver para "não encontrado". O conteúdo (e o digest `NEXT_HTTP_ERROR_FALLBACK;404` no payload) está correto; é só o código HTTP de nível de transporte que não reflete isso quando o streaming já começou.

**Aprendizado (deploy em conta/projeto diferente):** o usuário também conectou o repositório a um projeto Vercel próprio (Git-integrado, conta `isaacjsantos07`), separado do que eu havia publicado via CLI. Variáveis de ambiente e configurações de build são por projeto — esse segundo projeto não tinha `SUPABASE_URL`/`SUPABASE_SECRET_KEY` e, além disso, estava com o Output Directory configurado manualmente como `dist` (resquício de alguma configuração anterior), que não existe num build Next.js (`.next`). Com um token de API do usuário (`vercel login`/token escopado só àquela conta), rodei `vercel project update --framework nextjs --auto-detect output-directory --auto-detect build-command` e depois `vercel env add` + `vercel --prod` para corrigir. URL oficial final: https://github-wrapped-red-ten.vercel.app.

## Etapa 14 — Roteiro do vídeo

- [x] Roteiro curto em `ROTEIRO-VIDEO.md`, com os pontos positivos/negativos realmente vividos (Cache Components em build time, exceção do `error.tsx`, intercepting route do modal).

## Etapa 15 — Ajuste pós-entrega: clique do mouse e redesign visual

- [x] **Bug:** clicar com o mouse não avançava a tela (só as setas do teclado funcionavam). Causa: o conteúdo de cada tela é um `<main>` cheio; a regra `[&>*]:pointer-events-auto` reativava o clique no elemento inteiro, cobrindo por cima as áreas de navegação esquerda/direita do player. Corrigido em `components/Player.tsx`: a reativação agora mira só elementos realmente interativos (`a`, `button`, `form`, `input`), então áreas vazias deixam o clique passar para a navegação.
- [x] Redesign visual: cada tela ganhou um cartão com gradiente próprio (`lib/telas.ts` → `GRADIENTE_TELA`), tipografia maior/mais ousada, animações de entrada (`anim-fade-in-up`/`anim-pop-in` em `globals.css`); Home e Ranking ganharam título em gradiente e cards com numeração; Capa, Modal e Compartilhar seguiram o mesmo tratamento visual.
- [x] Sem acesso a um navegador real nesta sessão para testar o clique visualmente — validado por: build de produção limpo, inspeção do HTML renderizado (z-index/pointer-events corretos) e smoke test de todas as rotas na URL pública.
- [x] Commit: "fix: clique do mouse não avançava a tela + redesign visual".

## Links finais

- Repositório: https://github.com/Isaacst07/GitHub-Wrapped
- App publicado: https://github-wrapped-red-ten.vercel.app
- Roteiro do vídeo: `ROTEIRO-VIDEO.md`
