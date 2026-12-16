import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { obterWrappedComReacoes, registrarVisualizacao, tagDoUsuario } from "@/lib/wrapped";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ usuario: string }> },
) {
  const { usuario } = await params;
  const wrapped = await obterWrappedComReacoes(usuario);

  if (!wrapped) {
    return NextResponse.json({ erro: "Wrapped não encontrado." }, { status: 404 });
  }

  await registrarVisualizacao(wrapped.row.id);
  revalidateTag(tagDoUsuario(usuario), "hours");
  revalidateTag("ranking", "minutes");
  return NextResponse.json({ ok: true });
}
