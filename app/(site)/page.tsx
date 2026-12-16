import { Suspense } from "react";
import Link from "next/link";
import { FormularioHome } from "@/components/FormularioHome";
import { obterMaisVistos } from "@/lib/ranking";

async function MaisVistos() {
  const itens = await obterMaisVistos(5);

  if (itens.length === 0) {
    return <p className="text-sm text-zinc-500">Ainda não há Wrappeds gerados.</p>;
  }

  return (
    <ol className="flex w-full max-w-md flex-col gap-2">
      {itens.map((item, i) => (
        <li key={item.username}>
          <Link
            href={`/${item.username}`}
            className="flex items-center justify-between rounded-lg border border-black/10 px-4 py-2 hover:border-black/30 dark:border-white/15 dark:hover:border-white/30"
          >
            <span>
              {i + 1}. {item.username}
            </span>
            <span className="text-sm text-zinc-500">{item.views} visualizações</span>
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
        <div key={i} className="h-10 animate-pulse rounded-lg bg-black/5 dark:bg-white/10" />
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center gap-10 px-6 py-24">
      <div className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">GitHub Wrapped</h1>
        <p className="max-w-md text-zinc-600 dark:text-zinc-400">
          Digite um usuário do GitHub e veja a retrospectiva do ano, no estilo Spotify Wrapped.
        </p>
      </div>

      <FormularioHome />

      <section className="flex w-full max-w-md flex-col items-center gap-4">
        <h2 className="text-sm font-medium uppercase tracking-wide text-zinc-500">
          Wrappeds mais vistos
        </h2>
        <Suspense fallback={<MaisVistosEsqueleto />}>
          <MaisVistos />
        </Suspense>
      </section>
    </main>
  );
}
