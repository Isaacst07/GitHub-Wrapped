import { createClient } from "@supabase/supabase-js";

export function supabaseServer() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_URL e SUPABASE_SECRET_KEY precisam estar definidos em .env.local");
  }
  return createClient(url, key, {
    auth: { persistSession: false },
  });
}

export type WrappedRow = {
  id: string;
  username: string;
  year: number;
  data: import("@/lib/metrics").WrappedMetrics;
  views: number;
  created_at: string;
  updated_at: string;
};

export type ReactionKind = "fogo" | "palmas" | "uau";

export type ReactionRow = {
  id: number;
  wrapped_id: string;
  kind: ReactionKind;
  created_at: string;
};
