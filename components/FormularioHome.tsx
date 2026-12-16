"use client";

import { useFormStatus } from "react-dom";
import { gerarWrapped } from "@/lib/actions";

function BotaoGerar() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-foreground px-6 py-3 font-medium text-background transition-opacity disabled:opacity-50"
    >
      {pending ? "Gerando…" : "Gerar Wrapped"}
    </button>
  );
}

export function FormularioHome() {
  return (
    <form action={gerarWrapped} className="flex w-full max-w-md gap-2">
      <input
        name="username"
        required
        pattern="[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}"
        maxLength={39}
        placeholder="usuário do GitHub"
        className="flex-1 rounded-full border border-black/10 px-4 py-3 outline-none focus:border-black/30 dark:border-white/15 dark:focus:border-white/30"
      />
      <BotaoGerar />
    </form>
  );
}
