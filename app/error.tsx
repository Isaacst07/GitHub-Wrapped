"use client";

export default function ErroGeral({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <span className="text-5xl">⚠️</span>
      <h2 className="text-2xl font-bold tracking-tight">Algo deu errado</h2>
      <p className="max-w-sm text-zinc-500 dark:text-zinc-400">{error.message || "Tente novamente em instantes."}</p>
      <button
        onClick={reset}
        className="rounded-full bg-foreground px-6 py-3 font-semibold text-background transition-transform hover:scale-105 active:scale-95"
      >
        Tentar de novo
      </button>
    </main>
  );
}
