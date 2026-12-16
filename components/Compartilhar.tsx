import type { WrappedMetrics } from "@/lib/metrics";

export function Compartilhar({ metrics }: { metrics: WrappedMetrics }) {
  const url = `/${metrics.usuario}`;

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <span className="text-4xl">🔗</span>
      <h2 className="text-2xl font-bold tracking-tight">Compartilhar</h2>
      <p className="text-zinc-500 dark:text-zinc-400">
        O Wrapped de <strong>{metrics.nome ?? metrics.usuario}</strong> está pronto. Envie o link:
      </p>
      <code className="rounded-lg bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 px-4 py-2 text-sm font-medium text-violet-700 dark:text-violet-300">
        {url}
      </code>
    </div>
  );
}
