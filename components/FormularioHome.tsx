"use client";

import { useFormStatus } from "react-dom";
import { gerarWrapped } from "@/lib/actions";

function BotaoGerar() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-600 px-6 py-3 font-semibold text-white
        shadow-lg shadow-violet-600/25 transition-transform hover:scale-[1.03] active:scale-95
        disabled:opacity-50 disabled:hover:scale-100"
    >
      {pending ? "Gerando…" : "Gerar Wrapped"}
    </button>
  );
}

export function FormularioHome() {
  return (
    <form action={gerarWrapped} className="flex w-full gap-2">
      <input
        name="username"
        required
        pattern="[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}"
        maxLength={39}
        placeholder="usuário do GitHub"
        className="flex-1 rounded-full border border-black/10 bg-white px-5 py-3 outline-none
          focus:border-violet-400 focus:ring-2 focus:ring-violet-400/30
          dark:border-white/15 dark:bg-white/5 dark:focus:border-violet-500"
      />
      <BotaoGerar />
    </form>
  );
}
