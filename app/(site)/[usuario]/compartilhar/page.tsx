import { notFound } from "next/navigation";
import Link from "next/link";
import { obterWrappedComReacoes } from "@/lib/wrapped";
import { Compartilhar } from "@/components/Compartilhar";

export const instant = false;

export default async function CompartilharPagina({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;
  const wrapped = await obterWrappedComReacoes(usuario);
  if (!wrapped) notFound();

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-24">
      <Compartilhar metrics={wrapped.row.data} />
      <Link href={`/${usuario}`} className="text-sm font-medium text-violet-600 hover:underline dark:text-violet-400">
        ← Voltar para o Wrapped
      </Link>
    </main>
  );
}
