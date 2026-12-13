"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Secciones";
import { reiniciarDemo } from "@/lib/panel/almacen";

const SECCIONES = [
  { href: "/panel", nombre: "Hoy" },
  { href: "/panel/clientes", nombre: "Clientes" },
];

export default function Marco({ children }: { children: React.ReactNode }) {
  const ruta = usePathname();

  return (
    <div className="min-h-dvh bg-caliche">
      <aside aria-label="Aviso de demo" className="bg-tinta text-[14px] text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-2 sm:px-8">
          <p>Demo: los cambios se guardan solo en este navegador.</p>
          <button
            type="button"
            onClick={() => {
              if (confirm("¿Volver a los clientes de muestra? Se borra lo que hayas cambiado."))
                reiniciarDemo();
            }}
            className="sobre-oscuro min-h-9 font-semibold text-sol underline underline-offset-4"
          >
            Reiniciar demo
          </button>
        </div>
      </aside>
      <header className="border-b-2 border-tinta bg-sol">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 pt-3 sm:px-8">
          <Link href="/panel" className="flex min-h-11 items-center gap-2.5 pb-3">
            <Logo className="size-8" />
            <span className="font-letrero text-2xl leading-none font-black">Mediodía</span>
            <span className="rounded-full bg-tinta px-2.5 py-0.5 text-[13px] font-semibold text-sol">
              Panel
            </span>
          </Link>
          <nav aria-label="Panel" className="flex items-end gap-1 self-end">
            {SECCIONES.map((s) => {
              const activa = s.href === "/panel" ? ruta === "/panel" : ruta.startsWith(s.href);
              return (
                <Link
                  key={s.href}
                  href={s.href}
                  aria-current={activa ? "page" : undefined}
                  className={`-mb-[2px] flex min-h-11 items-center rounded-t-md border-2 px-5 font-semibold ${
                    activa ? "border-tinta border-b-caliche bg-caliche" : "border-transparent hover:underline"
                  }`}
                >
                  {s.nombre}
                </Link>
              );
            })}
            <Link
              href="/"
              className="ml-2 hidden min-h-11 items-center px-3 font-semibold hover:underline sm:flex"
            >
              Ver el sitio
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">{children}</main>
    </div>
  );
}
