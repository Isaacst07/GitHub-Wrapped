"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { reagir, type ReagirState } from "@/lib/actions";
import type { ReactionKind } from "@/lib/supabase";

const EMOJI: Record<ReactionKind, string> = { fogo: "🔥", palmas: "👏", uau: "😲" };

export function Reacoes({
  wrappedId,
  username,
  contagem,
}: {
  wrappedId: string;
  username: string;
  contagem: Record<ReactionKind, number>;
}) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState<ReagirState, FormData>(reagir, { ok: false });

  useEffect(() => {
    if (state.ok) router.refresh();
  }, [state, router]);

  return (
    <form action={formAction} className="flex gap-3">
      <input type="hidden" name="wrappedId" value={wrappedId} />
      <input type="hidden" name="username" value={username} />
      {(Object.keys(EMOJI) as ReactionKind[]).map((kind) => (
        <button
          key={kind}
          type="submit"
          name="kind"
          value={kind}
          disabled={isPending}
          className="flex flex-col items-center gap-1 rounded-xl border border-black/10 px-4 py-2 disabled:opacity-50 dark:border-white/15"
        >
          <span className="text-2xl">{EMOJI[kind]}</span>
          <span className="text-xs text-zinc-500">{contagem[kind]}</span>
        </button>
      ))}
    </form>
  );
}
