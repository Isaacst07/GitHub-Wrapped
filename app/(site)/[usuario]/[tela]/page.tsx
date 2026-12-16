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
    <main className="flex flex-1 flex-col items-center justify-center gap-7 px-7 py-16 text-center">
      {tela === "numeros" && (
        <>
          <h2 className="text-sm font-semibold tracking-[0.2em] text-white/70 uppercase">
            Números do ano
          </h2>
          <div className="flex flex-col gap-7">
            <div>
              <p className="text-7xl font-black tracking-tight">{m.numeros.repositorios}</p>
              <p className="mt-1 text-white/70">repositórios públicos</p>
            </div>
            <div>
              <p className="text-7xl font-black tracking-tight">{m.numeros.seguidores}</p>
              <p className="mt-1 text-white/70">seguidores</p>
            </div>
            <div>
              <p className="text-7xl font-black tracking-tight">{m.numeros.estrelas}</p>
              <p className="mt-1 text-white/70">estrelas recebidas</p>
            </div>
          </div>
        </>
      )}

      {tela === "linguagens" && (
        <>
          <h2 className="text-sm font-semibold tracking-[0.2em] text-white/70 uppercase">
            Linguagens mais usadas
          </h2>
          {m.linguagens.length === 0 ? (
            <p className="text-white/70">Nenhum repositório com linguagem definida.</p>
          ) : (
            <ol className="flex w-full max-w-xs flex-col gap-3">
              {m.linguagens.map((l, i) => (
                <li
                  key={l.nome}
                  className="flex items-center gap-4 rounded-2xl bg-white/10 px-5 py-3 text-left backdrop-blur-sm"
                >
                  <span className="text-2xl font-black text-white/50">{i + 1}</span>
                  <span className="flex-1 text-lg font-semibold">{l.nome}</span>
                  <span className="text-white/60">{l.quantidade}</span>
                </li>
              ))}
            </ol>
          )}
        </>
      )}

      {tela === "destaque" && (
        <>
          <h2 className="text-sm font-semibold tracking-[0.2em] text-white/70 uppercase">
            Repositório destaque
          </h2>
          {m.destaque ? (
            <div className="flex w-full max-w-xs flex-col gap-3 rounded-2xl bg-white/10 p-6 backdrop-blur-sm">
              <p className="text-2xl font-bold break-words">{m.destaque.nome}</p>
              <p className="text-white/70">{m.destaque.descricao ?? "Sem descrição."}</p>
              <p className="text-xl font-semibold">⭐ {m.destaque.estrelas}</p>
              <a
                href={m.destaque.url}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block rounded-full bg-white px-5 py-2 text-sm font-semibold text-black"
              >
                Ver no GitHub
              </a>
            </div>
          ) : (
            <p className="text-white/70">Nenhum repositório público encontrado.</p>
          )}
        </>
      )}

      {tela === "ritmo" && (
        <>
          <h2 className="text-sm font-semibold tracking-[0.2em] text-white/70 uppercase">Ritmo</h2>
          {m.ritmo ? (
            <div className="flex flex-col items-center gap-2">
              <p className="text-4xl font-black capitalize">{m.ritmo.diaSemana}</p>
              <p className="text-2xl font-semibold text-white/85">{m.ritmo.faixaHorario}</p>
              <p className="mt-3 max-w-xs text-sm text-white/60">
                Baseado nos últimos {m.ritmo.baseadoEm} eventos públicos (a API do GitHub só cobre os
                últimos 30 dias, até 300 eventos).
              </p>
            </div>
          ) : (
            <p className="max-w-xs text-white/70">
              Sem atividade pública nos últimos 30 dias para calcular um ritmo.
            </p>
          )}
        </>
      )}

      {tela === "resumo" && (
        <>
          <h2 className="text-sm font-semibold tracking-[0.2em] text-white/70 uppercase">
            Resumo {m.ano}
          </h2>
          <div className="flex flex-col gap-2 text-lg font-medium">
            <p>⭐ {m.numeros.estrelas} estrelas recebidas</p>
            <p>💻 {m.linguagens[0]?.nome ?? "—"} foi sua linguagem #1</p>
            <p>🏆 Destaque: {m.destaque?.nome ?? "—"}</p>
          </div>

          <Reacoes wrappedId={wrapped.row.id} username={usuario} contagem={wrapped.reacoes} />

          <div className="mt-2 flex gap-3 text-sm font-semibold">
            <Link
              href={`/${usuario}/compartilhar`}
              className="rounded-full bg-white px-5 py-2 text-black"
            >
              Compartilhar
            </Link>
            <form action={atualizar}>
              <input type="hidden" name="username" value={usuario} />
              <button type="submit" className="rounded-full bg-white/15 px-5 py-2 backdrop-blur-sm">
                Atualizar dados
              </button>
            </form>
          </div>
        </>
      )}
    </main>
  );
}
