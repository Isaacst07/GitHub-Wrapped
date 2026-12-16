export const TELAS = ["numeros", "linguagens", "destaque", "ritmo", "resumo"] as const;

export type Tela = (typeof TELAS)[number];

export function ehTela(valor: string): valor is Tela {
  return (TELAS as readonly string[]).includes(valor);
}

export function telaSeguinte(tela: Tela): Tela | null {
  const i = TELAS.indexOf(tela);
  return i < TELAS.length - 1 ? TELAS[i + 1] : null;
}

export function telaAnterior(tela: Tela): Tela | null {
  const i = TELAS.indexOf(tela);
  return i > 0 ? TELAS[i - 1] : null;
}

/** Gradiente de fundo por tela, no estilo "cartão colorido" do Spotify Wrapped. */
export const GRADIENTE_TELA: Record<Tela, string> = {
  numeros: "from-violet-600 via-indigo-700 to-indigo-950",
  linguagens: "from-emerald-500 via-teal-700 to-emerald-950",
  destaque: "from-amber-400 via-orange-600 to-rose-950",
  ritmo: "from-pink-500 via-fuchsia-700 to-purple-950",
  resumo: "from-sky-500 via-blue-700 to-indigo-950",
};
