import type { WrappedMetrics } from "@/lib/metrics";

export function Compartilhar({ metrics }: { metrics: WrappedMetrics }) {
  const url = `/${metrics.usuario}`;

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <h2 className="text-2xl font-semibold tracking-tight">Compartilhar</h2>
      <p className="text-zinc-500">
        O Wrapped de <strong>{metrics.nome ?? metrics.usuario}</strong> está pronto. Envie o link:
      </p>
      <code className="rounded-lg bg-black/5 px-4 py-2 text-sm dark:bg-white/10">{url}</code>
    </div>
  );
}
