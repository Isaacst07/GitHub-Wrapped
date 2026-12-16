import { Suspense } from "react";
import Link from "next/link";
import { FormularioHome } from "@/components/FormularioHome";
import { obterMaisVistos } from "@/lib/ranking";

async function MaisVistos() {
  const itens = await obterMaisVistos(5);

  if (itens.length === 0) {
    return <p className="text-sm text-zinc-500 dark:text-zinc-400">Ainda não há Wrappeds gerados.</p>;
  }

  return (
    <ol className="flex w-full max-w-md flex-col gap-2">
      {itens.map((item, i) => (
        <li key={item.username}>
          <Link
            href={`/${item.username}`}
            className="flex items-center gap-3 rounded-xl border border-black/10 bg-white/60 px-4 py-3
              transition-colors hover:border-violet-400 dark:border-white/10 dark:bg-white/5 dark:hover:border-violet-500"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-xs font-bold text-white">
              {i + 1}
            </span>
            <span className="flex-1 truncate font-medium">{item.username}</span>
            <span className="text-sm text-zinc-500 dark:text-zinc-400">{item.views} views</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

function MaisVistosEsqueleto() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-14 animate-pulse rounded-xl bg-black/5 dark:bg-white/10" />
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <main className="relative flex flex-1 flex-col items-center gap-12 overflow-hidden px-6 py-24">
      <div
        aria-hidden
        className="pointer-events-none absolute top-[-10%] left-1/2 h-[28rem] w-[36rem] -translate-x-1/2
          rounded-full bg-gradient-to-br from-violet-500/30 via-fuchsia-500/20 to-sky-500/20 blur-3xl"
      />

      <div className="anim-fade-in-up relative flex flex-col items-center gap-4 text-center">
        <h1 className="bg-gradient-to-br from-violet-600 via-fuchsia-600 to-indigo-700 bg-clip-text text-5xl font-black tracking-tight text-transparent dark:from-violet-400 dark:via-fuchsia-400 dark:to-indigo-400 sm:text-6xl">
          GitHub Wrapped
        </h1>
        <p className="max-w-md text-zinc-600 dark:text-zinc-400">
          Digite um usuário do GitHub e veja a retrospectiva do ano, no estilo Spotify Wrapped.
        </p>
      </div>

      <div className="relative w-full max-w-md">
        <FormularioHome />
      </div>

      <section className="relative flex w-full max-w-md flex-col items-center gap-4">
        <h2 className="text-sm font-semibold tracking-[0.2em] text-zinc-500 uppercase dark:text-zinc-400">
          Wrappeds mais vistos
        </h2>
        <Suspense fallback={<MaisVistosEsqueleto />}>
          <MaisVistos />
        </Suspense>
        <Link
          href="/ranking"
          className="text-sm font-medium text-violet-600 hover:underline dark:text-violet-400"
        >
          Ver ranking completo →
        </Link>
      </section>
    </main>
  );
}
