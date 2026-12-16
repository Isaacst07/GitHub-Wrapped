import { notFound } from "next/navigation";
import { obterWrappedComReacoes } from "@/lib/wrapped";
import { Compartilhar } from "@/components/Compartilhar";
import { Modal } from "@/components/Modal";

export const instant = false;

export default async function CompartilharModal({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;
  const wrapped = await obterWrappedComReacoes(usuario);
  if (!wrapped) notFound();

  return (
    <Modal fecharHref={`/${usuario}`}>
      <Compartilhar metrics={wrapped.row.data} />
    </Modal>
  );
}
