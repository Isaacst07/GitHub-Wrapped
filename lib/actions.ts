"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { garantirWrapped, registrarReacao, regerarWrapped, tagDoUsuario } from "@/lib/wrapped";
import type { ReactionKind } from "@/lib/supabase";

const USERNAME_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

function usernameValido(username: string): boolean {
  return USERNAME_REGEX.test(username);
}

/** Gera (ou reaproveita) o wrapped de um usuário e redireciona para a capa. */
export async function gerarWrapped(formData: FormData): Promise<void> {
  const username = String(formData.get("username") ?? "").trim();
  if (!usernameValido(username)) {
    redirect("/");
  }

  await garantirWrapped(username);
  updateTag(tagDoUsuario(username));
  updateTag("ranking");
  redirect(`/${username}`);
}

/** Busca os dados de novo no GitHub e regrava o wrapped, mantendo a mesma URL. */
export async function atualizar(formData: FormData): Promise<void> {
  const username = String(formData.get("username") ?? "").trim();
  if (!usernameValido(username)) {
    redirect("/");
  }

  await regerarWrapped(username);
  updateTag(tagDoUsuario(username));
  updateTag("ranking");
  redirect(`/${username}`);
}

export type ReagirState = { ok: boolean; message?: string };

const KINDS_VALIDOS: ReactionKind[] = ["fogo", "palmas", "uau"];

/** Registra uma reação de visitante a um wrapped. Usada com useActionState. */
export async function reagir(_prevState: ReagirState, formData: FormData): Promise<ReagirState> {
  const wrappedId = String(formData.get("wrappedId") ?? "");
  const username = String(formData.get("username") ?? "");
  const kind = String(formData.get("kind") ?? "") as ReactionKind;

  if (!wrappedId || !username || !KINDS_VALIDOS.includes(kind)) {
    return { ok: false, message: "Reação inválida." };
  }

  await registrarReacao(wrappedId, kind);
  updateTag(tagDoUsuario(username));
  updateTag("ranking");
  return { ok: true };
}
