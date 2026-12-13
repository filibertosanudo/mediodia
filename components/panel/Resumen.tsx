"use client";

import Link from "next/link";
import { Cargando, EtiquetaEtapa, Titulo, dineroCorto, useHoy } from "@/components/panel/comun";
import { diasEntre, fechaLarga, fechaRelativa } from "@/lib/fechas";
import { usePanel } from "@/lib/panel/almacen";
import {
  DIAS_CFE_NORMAL,
  enMinuscula,
  esperaCfe,
  NOMBRE_ORIGEN,
  PASOS_CFE,
  pendiente,
  type Cliente,
  type Origen,
} from "@/lib/panel/datos";
import { PANEL } from "@/lib/tarifa";

export default function Resumen() {
  const datos = usePanel();
  const hoy = useHoy();
  if (!datos || !hoy) return <Cargando />;

  const { clientes } = datos;
  const enDias = (f: string | undefined, desde: number, hasta: number) =>
    f !== undefined && diasEntre(hoy, f) >= desde && diasEntre(hoy, f) <= hasta;

  const visitasSemana = clientes.filter((c) => c.etapa === "visita" && enDias(c.fechas.visita, 0, 6));
  const porCerrar = clientes.filter((c) => c.etapa === "propuesta");
  const vendidos = clientes.filter((c) => c.etapa !== "perdido" && enDias(c.fechas.firma, -30, 0));
  const generando = clientes.filter((c) => c.etapa === "generando");
  const kwp = (generando.reduce((a, c) => a + c.paneles, 0) * PANEL.watts) / 1000;

  const agenda = clientes
    .map((c) => ({ c, p: pendiente(c, hoy) }))
    .filter((x): x is { c: Cliente; p: NonNullable<typeof x.p> } => x.p !== null)
    .filter((x) => x.p.urgente || diasEntre(hoy, x.p.dia) <= 1)
    .sort((a, b) => Number(b.p.urgente) - Number(a.p.urgente) || a.p.dia.localeCompare(b.p.dia));

  const tramites = clientes
    .filter((c) => c.etapa === "cfe")
    .map((c) => ({ c, e: esperaCfe(c, hoy)! }))
    .sort((a, b) => b.e.dias - a.e.dias);

  const recientes = clientes.filter((c) => c.fechas.solicitud && diasEntre(c.fechas.solicitud, hoy) <= 90);
  const porOrigen = (Object.keys(NOMBRE_ORIGEN) as Origen[])
    .map((o) => ({ o, n: recientes.filter((c) => c.origen === o).length }))
    .sort((a, b) => b.n - a.n);
  const mayor = Math.max(1, ...porOrigen.map((x) => x.n));
  const delSitio = porOrigen.find((x) => x.o === "calculadora")?.n ?? 0;

  return (
    <>
      <Titulo detalle={fechaLarga(hoy)}>Hoy</Titulo>

      <dl className="grid grid-cols-2 border-y-2 border-tinta lg:grid-cols-4">
        <Cifra nombre="Visitas en 7 días" valor={String(visitasSemana.length)} />
        <Cifra
          nombre="Propuestas por cerrar"
          valor={String(porCerrar.length)}
          nota={`${dineroCorto(porCerrar.reduce((a, c) => a + c.precio, 0))} en juego`}
        />
        <Cifra
          nombre="Vendido en 30 días"
          valor={dineroCorto(vendidos.reduce((a, c) => a + c.precio, 0))}
          nota={`${vendidos.length} ${vendidos.length === 1 ? "sistema" : "sistemas"}`}
        />
        <Cifra
          nombre="Casas generando"
          valor={String(generando.length)}
          nota={`${kwp.toFixed(1)} kWp instalados`}
        />
      </dl>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1.3fr_1fr]">
        <section aria-labelledby="pendientes-t">
          <h2 id="pendientes-t" className="font-letrero text-3xl font-bold">
            Para hoy y mañana
          </h2>
          {agenda.length === 0 ? (
            <p className="mt-4 text-tinta-suave">Nada pendiente. Buen día para pedir recomendaciones.</p>
          ) : (
            <ul className="mt-4 border-t border-caliche-oscuro">
              {agenda.map(({ c, p }) => (
                <li key={c.id} className="border-b border-caliche-oscuro">
                  <Link
                    href={`/panel/clientes#${c.id}`}
                    className="flex items-start justify-between gap-4 py-3.5 hover:bg-white/60"
                  >
                    <span>
                      <span className="block font-semibold">{c.nombre}</span>
                      <span
                        className={`block text-[15px] ${p.urgente ? "font-semibold text-rojo" : "text-tinta-suave"}`}
                      >
                        {p.texto}
                      </span>
                    </span>
                    <span className="shrink-0 text-right text-[15px]">
                      <span className="block first-letter:uppercase">
                        {p.urgente && p.dia <= hoy ? "hoy" : fechaRelativa(p.dia, hoy)}
                      </span>
                      <span className="mt-1 block">
                        <EtiquetaEtapa etapa={c.etapa} />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="cfe-t">
          <h2 id="cfe-t" className="font-letrero text-3xl font-bold">
            Trámites con CFE
          </h2>
          <p className="mt-1 text-[15px] text-tinta-suave">
            Arriba de {DIAS_CFE_NORMAL} días sin avance, toca llamar.
          </p>
          <ul className="mt-4 space-y-3">
            {tramites.map(({ c, e }) => {
              const atorado = e.dias > DIAS_CFE_NORMAL;
              return (
                <li key={c.id}>
                  <Link
                    href={`/panel/clientes#${c.id}`}
                    className={`block rounded-md border-2 bg-white p-4 hover:border-tinta ${
                      atorado ? "border-rojo" : "border-caliche-oscuro"
                    }`}
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-semibold">{c.nombre}</span>
                      <span
                        className={`text-[15px] ${atorado ? "font-semibold text-rojo" : "text-tinta-suave"}`}
                      >
                        {e.dias} {e.dias === 1 ? "día" : "días"} esperando
                      </span>
                    </span>
                    <span className="mt-3 flex gap-1.5" aria-hidden>
                      {PASOS_CFE.map((p, i) => (
                        <span
                          key={p.hito}
                          className={`h-1.5 flex-1 rounded-full ${i < e.paso ? "bg-tinta" : "bg-caliche-oscuro"}`}
                        />
                      ))}
                    </span>
                    <span className="mt-2 block text-[15px] text-tinta-suave">
                      {e.paso === 0
                        ? "Falta ingresar la solicitud"
                        : `Listo: ${enMinuscula(PASOS_CFE[e.paso - 1].nombre)}`}
                      . Sigue: {enMinuscula(PASOS_CFE[e.paso]?.nombre ?? "")}.
                    </span>
                  </Link>
                </li>
              );
            })}
            {tramites.length === 0 && <li className="text-tinta-suave">No hay trámites abiertos.</li>}
          </ul>

          <h2 className="mt-12 font-letrero text-3xl font-bold">De dónde llegan</h2>
          <p className="mt-1 text-[15px] text-tinta-suave">
            La calculadora del sitio trajo {delSitio} de los {recientes.length} clientes de los últimos 90
            días.
          </p>
          <ul className="mt-4 space-y-3">
            {porOrigen.map(({ o, n }) => (
              <li key={o}>
                <span className="flex justify-between text-[15px]">
                  <span>{NOMBRE_ORIGEN[o]}</span>
                  <span className="cifras font-semibold">{n}</span>
                </span>
                <span className="mt-1 block h-2 rounded-full bg-caliche-oscuro" aria-hidden>
                  <span
                    className="block h-2 rounded-full bg-tinta"
                    style={{ width: `${(n / mayor) * 100}%` }}
                  />
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

function Cifra({ nombre, valor, nota }: { nombre: string; valor: string; nota?: string }) {
  return (
    <div className="border-caliche-oscuro py-5 pr-4 max-lg:odd:border-r max-lg:even:pl-4 max-lg:[&:nth-child(-n+2)]:border-b lg:border-r lg:pl-5 lg:first:pl-0 lg:last:border-r-0">
      <dt className="text-[15px] text-tinta-suave">{nombre}</dt>
      <dd className="cifras mt-1 font-letrero text-4xl leading-none font-bold">{valor}</dd>
      {nota && <dd className="mt-1 text-[14px] text-tinta-suave">{nota}</dd>}
    </div>
  );
}
