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

  await registrarVisualizacao(wrapped.id);

  const metrics = wrapped.data;

  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-100 p-0 sm:p-6 dark:bg-black">
      <main
        className="anim-fade-in-up flex min-h-dvh w-full flex-col items-center justify-center gap-6
          bg-gradient-to-br from-fuchsia-600 via-purple-700 to-indigo-950 px-6 py-24 text-center text-white
          sm:min-h-[min(880px,calc(100dvh-3rem))] sm:max-w-sm sm:rounded-[2rem] sm:shadow-2xl"
      >
        <Image
          src={metrics.avatarUrl}
          alt={metrics.usuario}
          width={128}
          height={128}
          className="anim-pop-in rounded-full ring-4 ring-white/30"
          unoptimized
        />
        <div>
          <h1 className="text-3xl font-black tracking-tight">{metrics.nome ?? metrics.usuario}</h1>
          <p className="text-white/70">@{metrics.usuario}</p>
        </div>
        <p className="rounded-full bg-white/15 px-4 py-1 text-sm font-semibold tracking-wide backdrop-blur-sm">
          Wrapped {metrics.ano}
        </p>
        <Link
          href={`/${metrics.usuario}/numeros`}
          className="mt-4 rounded-full bg-white px-10 py-3 font-bold text-black transition-transform hover:scale-105 active:scale-95"
        >
          Começar
        </Link>
      </main>
    </div>
  );
}
