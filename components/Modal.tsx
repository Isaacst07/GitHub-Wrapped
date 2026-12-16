import Link from "next/link";

export function Modal({
  children,
  fecharHref,
}: {
  children: React.ReactNode;
  fecharHref: string;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 dark:bg-zinc-900">
        {children}
        <Link
          href={fecharHref}
          className="mt-6 block w-full rounded-full border border-black/10 py-2 text-center text-sm dark:border-white/15"
        >
          Fechar
        </Link>
      </div>
    </div>
  );
}
