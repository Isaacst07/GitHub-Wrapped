"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { TELAS, telaAnterior, telaSeguinte, type Tela } from "@/lib/telas";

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
    <div className="flex flex-1 flex-col">
      <div className="flex gap-1 px-4 pt-4">
        {TELAS.map((t, i) => (
          <div key={t} className="h-1 flex-1 overflow-hidden rounded-full bg-black/10 dark:bg-white/15">
            <div
              className="h-full bg-foreground"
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
          className="absolute inset-y-0 left-0 w-1/3 cursor-pointer"
        />
        <button
          aria-label="Próxima tela"
          onClick={avancar}
          className="absolute inset-y-0 right-0 w-2/3 cursor-pointer"
        />
        <div className="pointer-events-none relative flex flex-1 flex-col [&>*]:pointer-events-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
