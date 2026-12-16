import { cacheLife, cacheTag, updateTag } from "next/cache";
import { getGithubEvents, getGithubRepos, getGithubUser } from "@/lib/github";
import { calcularMetricas, type WrappedMetrics } from "@/lib/metrics";
import { supabaseServer, type ReactionKind, type WrappedRow } from "@/lib/supabase";

export type WrappedComReacoes = {
  row: WrappedRow;
  reacoes: Record<ReactionKind, number>;
};

function tagDoUsuario(username: string) {
  return `wrapped-${username}`;
}

/** Leitura cacheada do wrapped salvo + contagem de reações, por usuário. */
export async function obterWrappedComReacoes(username: string): Promise<WrappedComReacoes | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(tagDoUsuario(username));

  const ano = new Date().getFullYear();
  const supabase = supabaseServer();

  const { data: row, error: erroWrapped } = await supabase
    .from("wrapped")
    .select("*")
    .eq("username", username)
    .eq("year", ano)
    .maybeSingle();

  if (erroWrapped) throw new Error(`Falha ao buscar wrapped: ${erroWrapped.message}`);
  if (!row) return null;

  const { data: reactionRows, error: erroReacoes } = await supabase
    .from("reactions")
    .select("kind")
    .eq("wrapped_id", row.id);

  if (erroReacoes) throw new Error(`Falha ao buscar reações: ${erroReacoes.message}`);

  const reacoes: Record<ReactionKind, number> = { fogo: 0, palmas: 0, uau: 0 };
  for (const r of reactionRows ?? []) {
    reacoes[r.kind as ReactionKind]++;
  }

  return { row: row as WrappedRow, reacoes };
}

/**
 * Garante que existe um wrapped salvo para o usuário no ano atual.
 * Retorna `null` quando o usuário não existe no GitHub (o chamador decide como tratar, ex. notFound()).
 */
export async function garantirWrapped(username: string): Promise<WrappedRow | null> {
  const ano = new Date().getFullYear();
  const supabase = supabaseServer();

  const { data: existente, error } = await supabase
    .from("wrapped")
    .select("*")
    .eq("username", username)
    .eq("year", ano)
    .maybeSingle();

  if (error) throw new Error(`Falha ao buscar wrapped: ${error.message}`);
  if (existente) return existente as WrappedRow;

  return regerarWrapped(username);
}

/** Busca os dados mais recentes no GitHub e regrava o wrapped, mesmo que já exista. */
export async function regerarWrapped(username: string): Promise<WrappedRow | null> {
  const ano = new Date().getFullYear();
  const user = await getGithubUser(username);
  if (!user) return null;

  const [repos, events] = await Promise.all([getGithubRepos(username), getGithubEvents(username)]);
  const metrics: WrappedMetrics = calcularMetricas(user, repos, events);

  const supabase = supabaseServer();
  const { data, error } = await supabase
    .from("wrapped")
    .upsert(
      { username, year: ano, data: metrics, updated_at: new Date().toISOString() },
      { onConflict: "username,year" },
    )
    .select("*")
    .single();

  if (error) throw new Error(`Falha ao salvar wrapped: ${error.message}`);

  updateTag(tagDoUsuario(username));
  updateTag("ranking");
  return data as WrappedRow;
}

export async function registrarReacao(wrappedId: string, username: string, kind: ReactionKind) {
  const supabase = supabaseServer();
  const { error } = await supabase.from("reactions").insert({ wrapped_id: wrappedId, kind });
  if (error) throw new Error(`Falha ao salvar reação: ${error.message}`);

  updateTag(tagDoUsuario(username));
  updateTag("ranking");
}

export async function registrarVisualizacao(wrappedId: string, username: string) {
  const supabase = supabaseServer();
  const { error } = await supabase.rpc("increment_views", { w: wrappedId });
  if (error) throw new Error(`Falha ao registrar visualização: ${error.message}`);

  updateTag(tagDoUsuario(username));
  updateTag("ranking");
}
