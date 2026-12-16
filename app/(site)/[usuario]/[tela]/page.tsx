import { notFound } from "next/navigation";
import Link from "next/link";
import { ehTela } from "@/lib/telas";
import { obterWrappedComReacoes } from "@/lib/wrapped";
import { atualizar } from "@/lib/actions";
import { Reacoes } from "@/components/Reacoes";

export const instant = false;

export default async function Tela({
  params,
}: {
  params: Promise<{ usuario: string; tela: string }>;
}) {
  const { usuario, tela } = await params;
  if (!ehTela(tela)) notFound();

  const wrapped = await obterWrappedComReacoes(usuario);
  if (!wrapped) notFound();

  const { data: m } = wrapped.row;

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-16 text-center">
      {tela === "numeros" && (
        <>
          <h2 className="text-sm uppercase tracking-wide text-zinc-500">Números do ano</h2>
          <div className="flex flex-col gap-4">
            <p className="text-5xl font-semibold">{m.numeros.repositorios}</p>
            <p className="text-zinc-500">repositórios públicos</p>
            <p className="text-5xl font-semibold">{m.numeros.seguidores}</p>
            <p className="text-zinc-500">seguidores</p>
            <p className="text-5xl font-semibold">{m.numeros.estrelas}</p>
            <p className="text-zinc-500">estrelas recebidas</p>
          </div>
        </>
      )}

      {tela === "linguagens" && (
        <>
          <h2 className="text-sm uppercase tracking-wide text-zinc-500">Linguagens mais usadas</h2>
          {m.linguagens.length === 0 ? (
            <p className="text-zinc-500">Nenhum repositório com linguagem definida.</p>
          ) : (
            <ol className="flex flex-col gap-2 text-left">
              {m.linguagens.map((l, i) => (
                <li key={l.nome} className="text-xl">
                  {i + 1}. {l.nome} <span className="text-zinc-500">({l.quantidade})</span>
                </li>
              ))}
            </ol>
          )}
        </>
      )}

      {tela === "destaque" && (
        <>
          <h2 className="text-sm uppercase tracking-wide text-zinc-500">Repositório destaque</h2>
          {m.destaque ? (
            <div className="flex flex-col gap-2">
              <p className="text-2xl font-semibold">{m.destaque.nome}</p>
              <p className="text-zinc-500">{m.destaque.descricao ?? "Sem descrição."}</p>
              <p className="text-lg">⭐ {m.destaque.estrelas}</p>
              <a href={m.destaque.url} target="_blank" rel="noreferrer" className="underline">
                Ver no GitHub
              </a>
            </div>
          ) : (
            <p className="text-zinc-500">Nenhum repositório público encontrado.</p>
          )}
        </>
      )}

      {tela === "ritmo" && (
        <>
          <h2 className="text-sm uppercase tracking-wide text-zinc-500">Ritmo</h2>
          {m.ritmo ? (
            <div className="flex flex-col gap-2">
              <p className="text-2xl font-semibold">{m.ritmo.diaSemana}</p>
              <p className="text-xl">{m.ritmo.faixaHorario}</p>
              <p className="max-w-xs text-sm text-zinc-500">
                Baseado nos últimos {m.ritmo.baseadoEm} eventos públicos (a API do GitHub só cobre os
                últimos 30 dias, até 300 eventos).
              </p>
            </div>
          ) : (
            <p className="max-w-xs text-zinc-500">
              Sem atividade pública nos últimos 30 dias para calcular um ritmo.
            </p>
          )}
        </>
      )}

      {tela === "resumo" && (
        <>
          <h2 className="text-sm uppercase tracking-wide text-zinc-500">Resumo {m.ano}</h2>
          <div className="flex flex-col gap-1 text-lg">
            <p>{m.numeros.estrelas} estrelas recebidas</p>
            <p>{m.linguagens[0]?.nome ?? "—"} foi sua linguagem #1</p>
            <p>Destaque: {m.destaque?.nome ?? "—"}</p>
          </div>

          <Reacoes wrappedId={wrapped.row.id} username={usuario} contagem={wrapped.reacoes} />

          <div className="flex gap-4 text-sm">
            <Link href={`/${usuario}/compartilhar`} className="underline">
              Compartilhar
            </Link>
            <form action={atualizar}>
              <input type="hidden" name="username" value={usuario} />
              <button type="submit" className="underline">
                Atualizar dados
              </button>
            </form>
          </div>
        </>
      )}
    </main>
  );
}
