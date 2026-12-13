import Link from "next/link";
import { Encabezado, Pie } from "@/components/Secciones";

export default function NoEncontrada() {
  return (
    <>
      <Encabezado />
      <main className="bg-sol">
        <div className="mx-auto max-w-6xl px-5 pt-16 pb-24 sm:px-8">
          <h1 className="max-w-[18ch] font-letrero text-5xl leading-[1.02] font-bold sm:text-7xl">
            Esta página no existe, pero tu recibo sí.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed">
            Puede que el enlace esté mal escrito o que la página ya no esté. Desde el inicio calculas en un
            minuto cuántos paneles necesitas.
          </p>
          <Link
            href="/"
            className="mt-8 inline-flex min-h-12 items-center rounded-full bg-tinta px-6 font-semibold text-sol hover:bg-celda"
          >
            Calcular mi ahorro
          </Link>
        </div>
      </main>
      <Pie />
    </>
  );
}
