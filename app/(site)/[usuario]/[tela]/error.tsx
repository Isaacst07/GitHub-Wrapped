"use client";

export default function ErroTela({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <h2 className="text-2xl font-semibold tracking-tight">Algo deu errado</h2>
      <p className="max-w-sm text-zinc-500">
        {error.message || "Não foi possível carregar esta tela. Pode ser o limite de requisições do GitHub."}
      </p>
      <button onClick={reset} className="rounded-full bg-foreground px-6 py-3 font-medium text-background">
        Tentar de novo
      </button>
    </main>
  );
}
