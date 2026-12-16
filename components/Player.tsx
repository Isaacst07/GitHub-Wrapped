"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { GRADIENTE_TELA, TELAS, telaAnterior, telaSeguinte, type Tela } from "@/lib/telas";

const DURACAO_MS = 7000;

export function Player({
  usuario,
  tela,
  children,
}: {
  usuario: string;
  tela: Tela;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const index = TELAS.indexOf(tela);
  const anterior = telaAnterior(tela);
  const seguinte = telaSeguinte(tela);

  function avancar() {
    if (seguinte) router.push(`/${usuario}/${seguinte}`);
  }
  function voltar() {
    if (anterior) router.push(`/${usuario}/${anterior}`);
  }

  useEffect(() => {
    if (!seguinte) return;
    const timer = setTimeout(() => router.push(`/${usuario}/${seguinte}`), DURACAO_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tela]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowRight") avancar();
      if (e.key === "ArrowLeft") voltar();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tela]);

  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-100 p-0 sm:p-6 dark:bg-black">
      <div
        className={`relative flex min-h-dvh w-full flex-col overflow-hidden bg-gradient-to-br text-white
          sm:min-h-[min(880px,calc(100dvh-3rem))] sm:max-w-sm sm:rounded-[2rem] sm:shadow-2xl
          ${GRADIENTE_TELA[tela]}`}
      >
        <div className="flex gap-1.5 px-4 pt-4">
          {TELAS.map((t, i) => (
            <div key={t} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full bg-white"
                style={{
                  width: i < index ? "100%" : i === index ? "100%" : "0%",
                  transition: i === index ? `width ${DURACAO_MS}ms linear` : "none",
                }}
              />
            </div>
          ))}
        </div>

        <div className="relative flex flex-1">
          <button
            aria-label="Tela anterior"
            onClick={voltar}
            className="group absolute inset-y-0 left-0 z-0 flex w-1/3 cursor-pointer items-center justify-start pl-2"
          >
            {anterior && (
              <span className="rounded-full bg-black/0 p-2 text-white/0 transition-colors group-hover:bg-black/15 group-hover:text-white/70">
                ‹
              </span>
            )}
          </button>
          <button
            aria-label="Próxima tela"
            onClick={avancar}
            className="group absolute inset-y-0 right-0 z-0 flex w-2/3 cursor-pointer items-center justify-end pr-2"
          >
            {seguinte && (
              <span className="rounded-full bg-black/0 p-2 text-white/0 transition-colors group-hover:bg-black/15 group-hover:text-white/70">
                ›
              </span>
            )}
          </button>
          <div
            key={tela}
            className="anim-fade-in-up pointer-events-none relative z-10 flex flex-1 flex-col
              [&_a]:pointer-events-auto [&_button]:pointer-events-auto
              [&_form]:pointer-events-auto [&_input]:pointer-events-auto"
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
