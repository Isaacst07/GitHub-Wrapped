import Link from "next/link";

export default function UsuarioNaoEncontrado() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Usuário não encontrado</h1>
      <p className="max-w-sm text-zinc-500">
        Não existe nenhum usuário com esse nome no GitHub. Confira a digitação e tente de novo.
      </p>
      <Link href="/" className="rounded-full bg-foreground px-6 py-3 font-medium text-background">
        Voltar para a Home
      </Link>
    </main>
  );
}
