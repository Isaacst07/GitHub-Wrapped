import { NextResponse } from "next/server";
import { obterWrappedComReacoes } from "@/lib/wrapped";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ usuario: string }> },
) {
  const { usuario } = await params;
  const wrapped = await obterWrappedComReacoes(usuario);

  if (!wrapped) {
    return NextResponse.json({ erro: "Wrapped não encontrado." }, { status: 404 });
  }

  return NextResponse.json(wrapped.row.data);
}
