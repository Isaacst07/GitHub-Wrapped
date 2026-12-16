import { cacheLife, cacheTag } from "next/cache";
import { supabaseServer, type WrappedRow } from "@/lib/supabase";

export type RankingItem = {
  username: string;
  year: number;
  views: number;
  reacoes: number;
};

function paraItem(row: WrappedRow & { reactions?: { count: number }[] }): RankingItem {
  return {
    username: row.username,
    year: row.year,
    views: row.views,
    reacoes: row.reactions?.[0]?.count ?? 0,
  };
}

export async function obterMaisVistos(limite = 10): Promise<RankingItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("ranking");

  const supabase = supabaseServer();
  const { data, error } = await supabase
    .from("wrapped")
    .select("*, reactions(count)")
    .order("views", { ascending: false })
    .limit(limite);

  if (error) throw new Error(`Falha ao buscar ranking: ${error.message}`);
  return (data ?? []).map(paraItem);
}

export async function obterMaisReagidos(limite = 10): Promise<RankingItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("ranking");

  const supabase = supabaseServer();
  const { data, error } = await supabase.from("wrapped").select("*, reactions(count)");

  if (error) throw new Error(`Falha ao buscar ranking: ${error.message}`);
  return (data ?? [])
    .map(paraItem)
    .sort((a, b) => b.reacoes - a.reacoes)
    .slice(0, limite);
}
