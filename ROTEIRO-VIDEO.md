# Roteiro do vídeo (3–4 min)

Curto e direto: fale olhando para a tela, mostrando o app e o código nos pontos indicados.
Sinta-se à vontade para usar suas próprias palavras — isto é um roteiro, não um texto para
decorar.

## 1. Primeira impressão (30s)

> "Esperava configurar bastante coisa manualmente — roteador, data fetching, cache. O
> `create-next-app` já entregou TypeScript, Tailwind e o App Router prontos, com
> `cacheComponents: true` ligado por padrão no `next.config.ts`. A primeira surpresa boa foi
> essa: o framework já vem com uma opinião forte sobre como buscar e cachear dados."

*(Mostrar: `next.config.ts` com `cacheComponents: true`.)*

## 2. Pontos positivos (60–90s)

- **Rotas que o sistema de arquivos já organiza:** `/[usuario]/[tela]` e o route group
  `(site)` deixaram a URL dinâmica óbvia de implementar — sem precisar de um arquivo de
  configuração de rotas separado.
- **Intercepting route pra modal de verdade:** `@modal/(.)compartilhar/page.tsx` abre
  "Compartilhar" como modal quando você navega pelo app, mas abre como página cheia se
  alguém colar o link direto. Isso em React puro exigiria lógica manual de histórico/estado.
- **Server Actions sem precisar criar uma API route pra cada form:** `gerarWrapped` e
  `reagir` em `lib/actions.ts` recebem `FormData` direto do HTML, sem `fetch`, sem
  serialização manual.

*(Mostrar: `app/(site)/[usuario]/@modal/(.)compartilhar/page.tsx` e `lib/actions.ts`.)*

## 3. Pontos negativos (60–90s)

- **Cache Components é rígido em build time:** com `'use cache'`, o Next tenta *prerenderizar*
  a rota já no build. Isso quebrou o build várias vezes até eu entender que: (1) rotas
  genuinamente dinâmicas (como `/[usuario]/[tela]`, que depende de um usuário que não existe
  ainda no build) precisam de `export const instant = false`; e (2) o banco de dados **precisa
  já existir** antes do primeiro `next build`, porque as funções cacheadas são avaliadas ali
  mesmo. Isso me pegou de surpresa: não dá pra fazer deploy e só depois criar a tabela.
- **`'use client'` tem exceções que o enunciado não deixa claro:** `error.tsx` precisa ser
  Client Component por exigência do próprio Next (é o jeito de receber a função `reset()`),
  mesmo quando a regra do projeto era "só no player, nas reações e no formulário".
- **Mensagens de erro de build são verbosas** mas, a favor do framework, sempre vêm com um
  link de documentação e sugestões concretas (ex. "set `export const instant = false`") —
  então mesmo sendo chato, dava pra resolver sem sair do terminal.

*(Mostrar: um erro real de build no terminal, com a sugestão do Next.)*

## 4. Comparação (30–45s)

> "Em React puro eu precisaria de React Router pra rotas, algo como React Query pra cache e
> streaming, e escrever à mão a lógica de modal-que-vira-página. O Next resolve isso com
> convenção de arquivos. O preço é a curva de aprendizado do próprio modelo de cache — é uma
> abstração nova (diferente de simplesmente 'sem cache' ou 'cache manual'), e falha de um
> jeito que só faz sentido depois que você já bateu a cabeça uma vez."

## 5. Veredito (20–30s)

> "Escolheria Next.js de novo para qualquer app com dados externos + banco, onde SEO e tempo
> de carregamento inicial importam — o roteamento e o cache pagam o investimento rápido. Não
> escolheria para algo extremamente interativo e client-heavy (um editor, um jogo), onde a
> divisão Server/Client Component atrapalha mais do que ajuda."
