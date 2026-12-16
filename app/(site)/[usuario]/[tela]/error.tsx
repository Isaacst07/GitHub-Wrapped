"use client";

export default function ErroTela({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center text-white">
      <span className="text-4xl">⚠️</span>
      <h2 className="text-2xl font-bold tracking-tight">Algo deu errado</h2>
      <p className="max-w-sm text-white/70">
        {error.message || "Não foi possível carregar esta tela. Pode ser o limite de requisições do GitHub."}
      </p>
      <button
        onClick={reset}
        className="rounded-full bg-white px-6 py-3 font-bold text-black transition-transform hover:scale-105 active:scale-95"
      >
        Tentar de novo
      </button>
    </main>
  );
}
