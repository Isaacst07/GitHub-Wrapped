import { notFound } from "next/navigation";
import { ehTela } from "@/lib/telas";
import { Player } from "@/components/Player";

export const instant = false;

export default async function TelaLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ usuario: string; tela: string }>;
}) {
  const { usuario, tela } = await params;
  if (!ehTela(tela)) notFound();

  return (
    <Player usuario={usuario} tela={tela}>
      {children}
    </Player>
  );
}
