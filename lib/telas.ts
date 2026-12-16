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
