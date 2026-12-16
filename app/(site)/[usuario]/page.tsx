import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { garantirWrapped, registrarVisualizacao } from "@/lib/wrapped";

export const instant = false;

export default async function Capa({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;
  const wrapped = await garantirWrapped(usuario);
  if (!wrapped) notFound();

  await registrarVisualizacao(wrapped.id, usuario);

  const metrics = wrapped.data;

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center">
      <Image
        src={metrics.avatarUrl}
        alt={metrics.usuario}
        width={120}
        height={120}
        className="rounded-full"
        unoptimized
      />
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{metrics.nome ?? metrics.usuario}</h1>
        <p className="text-zinc-500">@{metrics.usuario}</p>
      </div>
      <p className="text-lg font-medium">Wrapped {metrics.ano}</p>
      <Link
        href={`/${metrics.usuario}/numeros`}
        className="rounded-full bg-foreground px-8 py-3 font-medium text-background"
      >
        Começar
      </Link>
    </main>
  );
}
