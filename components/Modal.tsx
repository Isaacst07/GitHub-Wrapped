import Link from "next/link";

export function Modal({
  children,
  fecharHref,
}: {
  children: React.ReactNode;
  fecharHref: string;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6 backdrop-blur-sm">
      <div className="anim-pop-in w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl dark:bg-zinc-900">
        {children}
        <Link
          href={fecharHref}
          className="mt-6 block w-full rounded-full border border-black/10 py-2.5 text-center text-sm font-medium transition-colors hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/5"
        >
          Fechar
        </Link>
      </div>
    </div>
  );
}
