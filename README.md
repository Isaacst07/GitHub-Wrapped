# GitHub Wrapped

App Next.js 16 + Supabase que transforma a atividade pública de um usuário do GitHub numa
retrospectiva estilo Spotify Wrapped. Trabalho da disciplina Programação para Internet II
(IFPI, Prof. Rogério Silva). O enunciado completo está em `atividade-github-wrapped.md` e o
plano de implementação, etapa a etapa, em `PLANO.md`.

**App publicado:** https://github-wrapped-red-ten.vercel.app

## Como rodar localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

Testes (`lib/metrics.ts`):

```bash
npm test
```

## Variáveis de ambiente

Crie um `.env.local` na raiz (nunca commitado — já está no `.gitignore`):

```bash
SUPABASE_URL=https://SEU-PROJETO.supabase.co
SUPABASE_SECRET_KEY=sb_secret_...
GITHUB_TOKEN=ghp_...   # opcional: sem token, 60 req/hora; com token, 5000 req/hora
```

Antes de rodar, execute `supabase/schema.sql` no SQL Editor do seu projeto Supabase (cria as
tabelas `wrapped`/`reactions`, RLS e a função `increment_views`).

## Requisito → arquivo(s)

| # | Recurso | Onde foi atendido |
| --- | --- | --- |
| 1 | Sistema de Roteamento | `app/(site)/page.tsx`, `app/(site)/ranking/page.tsx` (estáticas) · `app/(site)/[usuario]/page.tsx`, `app/(site)/[usuario]/[tela]/page.tsx` (dinâmicas) · `app/(site)/` (route group) · `app/(site)/[usuario]/@modal/(.)compartilhar/page.tsx` (intercepting route) |
| 2 | Sistema de Layouts | `app/layout.tsx` (raiz: `metadata` + `next/font`) · `app/(site)/[usuario]/[tela]/layout.tsx` (player, persiste entre telas) |
| 3 | Sistema de Navegação | `<Link>` em `app/(site)/[usuario]/page.tsx`, `[tela]/page.tsx`, `app/(site)/page.tsx` · `useRouter` + teclado + avanço automático em `components/Player.tsx` |
| 4 | Loading e Streaming | `app/(site)/[usuario]/[tela]/loading.tsx` · dois `<Suspense>` independentes em `app/(site)/page.tsx` e em `app/(site)/ranking/page.tsx` |
| 5 | Tratamento de Erros | `notFound()` + `app/(site)/[usuario]/not-found.tsx` (usuário inexistente) · `app/(site)/[usuario]/[tela]/error.tsx` e `app/error.tsx` ("Tentar de novo") |
| 6 | Server Components | Toda busca de dados em `lib/` chamada a partir de Server Components/Actions; `'use client'` só em `components/Player.tsx`, `components/Reacoes.tsx` e `components/FormularioHome.tsx` |
| 7 | Busca de Dados | `lib/github.ts` (API do GitHub), `lib/supabase.ts` (cliente server-side), `lib/wrapped.ts`/`lib/ranking.ts` (banco) |
| 8 | Sistema de Cache | `'use cache'` + `cacheLife` + `cacheTag` em `lib/github.ts`, `lib/wrapped.ts` (`obterWrappedComReacoes`) e `lib/ranking.ts`; `updateTag` em `lib/wrapped.ts` (`regerarWrapped`, `registrarReacao`, `registrarVisualizacao`) |
| 9 | Server Actions | `gerarWrapped`, `atualizar` e `reagir` (com `useActionState`) em `lib/actions.ts` |
| 10 | API Routes | `app/api/wrapped/[usuario]/route.ts` (GET) e `app/api/wrapped/[usuario]/view/route.ts` (POST) |

## Stack

Next.js 16 (App Router, TypeScript, Cache Components) · Tailwind CSS · Supabase
(`@supabase/supabase-js`) · Vitest · Vercel.
