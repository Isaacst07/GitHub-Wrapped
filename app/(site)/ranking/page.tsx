import { Suspense } from "react";
import Link from "next/link";
import { obterMaisReagidos, obterMaisVistos, type RankingItem } from "@/lib/ranking";

const MEDALHA = ["🥇", "🥈", "🥉"];

function ListaEsqueleto() {
  return (
    <div className="flex w-full flex-col gap-2">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-14 animate-pulse rounded-xl bg-black/5 dark:bg-white/10" />
      ))}
    </div>
  );
}

function Lista({ itens, metrica }: { itens: RankingItem[]; metrica: "views" | "reacoes" }) {
  if (itens.length === 0) {
    return <p className="text-sm text-zinc-500 dark:text-zinc-400">Ainda não há dados suficientes.</p>;
  }
  return (
    <ol className="flex w-full flex-col gap-2">
      {itens.map((item, i) => (
        <li key={item.username}>
          <Link
            href={`/${item.username}`}
            className="flex items-center gap-3 rounded-xl border border-black/10 bg-white/60 px-4 py-3
              transition-colors hover:border-violet-400 dark:border-white/10 dark:bg-white/5 dark:hover:border-violet-500"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-xs font-bold text-white">
              {MEDALHA[i] ?? i + 1}
            </span>
            <span className="flex-1 truncate font-medium">{item.username}</span>
            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              {metrica === "views" ? `${item.views} views` : `${item.reacoes} reações`}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

async function MaisVistos() {
  const itens = await obterMaisVistos(10);
  return <Lista itens={itens} metrica="views" />;
}

async function MaisReagidos() {
  const itens = await obterMaisReagidos(10);
  return <Lista itens={itens} metrica="reacoes" />;
}

export default function Ranking() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-12 px-6 py-24">
      <h1 className="bg-gradient-to-br from-violet-600 via-fuchsia-600 to-indigo-700 bg-clip-text text-4xl font-black tracking-tight text-transparent dark:from-violet-400 dark:via-fuchsia-400 dark:to-indigo-400">
        Ranking
      </h1>

      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold tracking-[0.2em] text-zinc-500 uppercase dark:text-zinc-400">
          Mais vistos
        </h2>
        <Suspense fallback={<ListaEsqueleto />}>
          <MaisVistos />
        </Suspense>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold tracking-[0.2em] text-zinc-500 uppercase dark:text-zinc-400">
          Mais reagidos
        </h2>
        <Suspense fallback={<ListaEsqueleto />}>
          <MaisReagidos />
        </Suspense>
      </section>
    </main>
  );
}
