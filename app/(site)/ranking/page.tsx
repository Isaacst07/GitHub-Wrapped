import { Suspense } from "react";
import Link from "next/link";
import { obterMaisReagidos, obterMaisVistos, type RankingItem } from "@/lib/ranking";

function ListaEsqueleto() {
  return (
    <div className="flex w-full flex-col gap-2">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-10 animate-pulse rounded-lg bg-black/5 dark:bg-white/10" />
      ))}
    </div>
  );
}

function Lista({ itens, metrica }: { itens: RankingItem[]; metrica: "views" | "reacoes" }) {
  if (itens.length === 0) {
    return <p className="text-sm text-zinc-500">Ainda não há dados suficientes.</p>;
  }
  return (
    <ol className="flex w-full flex-col gap-2">
      {itens.map((item, i) => (
        <li key={item.username}>
          <Link
            href={`/${item.username}`}
            className="flex items-center justify-between rounded-lg border border-black/10 px-4 py-2 hover:border-black/30 dark:border-white/15 dark:hover:border-white/30"
          >
            <span>
              {i + 1}. {item.username}
            </span>
            <span className="text-sm text-zinc-500">
              {metrica === "views" ? `${item.views} visualizações` : `${item.reacoes} reações`}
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
      <h1 className="text-3xl font-semibold tracking-tight">Ranking</h1>

      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-medium uppercase tracking-wide text-zinc-500">Mais vistos</h2>
        <Suspense fallback={<ListaEsqueleto />}>
          <MaisVistos />
        </Suspense>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-medium uppercase tracking-wide text-zinc-500">Mais reagidos</h2>
        <Suspense fallback={<ListaEsqueleto />}>
          <MaisReagidos />
        </Suspense>
      </section>
    </main>
  );
}
