"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { primerNombre, useHoy } from "@/components/panel/comun";
import { Logo } from "@/components/Secciones";
import { fechaCorta, fechaLarga, sumarDias, ZONA } from "@/lib/fechas";
import { enlaceWhatsApp, negocio } from "@/lib/negocio";
import { usePanel } from "@/lib/panel/almacen";
import {
  bimestreDelRecibo,
  BONO_RECOMENDACION,
  proximaLimpieza,
  recomendados,
  type Cliente,
  type DatosPanel,
} from "@/lib/panel/datos";
import {
  kwhDelDia,
  kwhDesde,
  parteDelDia,
  pasosDelCliente,
  queSigue,
  type PasoCliente,
} from "@/lib/panel/seguimiento";
import { BIMESTRES, numero, PANEL, pesos, pesosRedondos, retorno, simular } from "@/lib/tarifa";

export default function Seguimiento({ id }: { id: string }) {
  const datos = usePanel();
  const hoy = useHoy();
  if (!datos || !hoy)
    return (
      <div role="status" className="min-h-dvh bg-sol py-24 text-center">
        Cargando tu instalación…
      </div>
    );
  const c = datos.clientes.find((x) => x.id === id);
  if (!c) return <NoEncontrada />;
  return <Pagina c={c} hoy={hoy} datos={datos} />;
}

function Encabezado() {
  return (
    <header className="bg-sol">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 pt-5 sm:px-8">
        <Link href="/" className="flex min-h-11 items-center gap-2.5">
          <Logo className="size-8" />
          <span className="font-letrero text-[1.5rem] leading-none font-black">{negocio.nombre}</span>
        </Link>
        <a
          href={`tel:+52${negocio.telefono.replace(/\D/g, "")}`}
          className="cifras min-h-11 content-center font-semibold underline-offset-4 hover:underline"
        >
          {negocio.telefono}
        </a>
      </div>
    </header>
  );
}

function NoEncontrada() {
  return (
    <>
      <Encabezado />
      <main className="bg-sol">
        <div className="mx-auto max-w-3xl px-5 pt-10 pb-20 sm:px-8">
          <h1 className="font-letrero text-4xl leading-none font-bold">No encontramos esta instalación</h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed">
            Revisa que el enlace esté completo, tal como te llegó por WhatsApp. Si sigue sin abrir, escríbenos
            y te lo mandamos de nuevo.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={enlaceWhatsApp("Hola, no me abre el enlace para ver cómo va mi instalación.")}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-12 items-center rounded-full bg-tinta px-6 font-semibold text-sol hover:bg-celda"
            >
              Escribir por WhatsApp
            </a>
            <Link
              href="/"
              className="inline-flex min-h-12 items-center rounded-full border-2 border-tinta px-6 font-semibold hover:bg-sol-claro"
            >
              Ir al inicio
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}

function Pagina({ c, hoy, datos }: { c: Cliente; hoy: string; datos: DatosPanel }) {
  const id = useId();
  const pasos = pasosDelCliente(c, hoy);
  const ahora = pasos.find((p) => p.estado === "ahora");
  const nombre = primerNombre(c.nombre);
  const kwp = (c.paneles * PANEL.watts) / 1000;
  const sim = simular(c.pago, c.tarifa, c.paneles);
  const julio = sim.bimestres[3].despues;

  let titulo: string;
  if (c.etapa === "generando") titulo = "Tus paneles ya están generando";
  else if (c.etapa === "perdido") titulo = "Tu propuesta sigue aquí";
  else titulo = ahora ? `Ahora: ${ahora.nombre.toLowerCase()}` : "En camino";

  return (
    <>
      <Encabezado />
      <main>
        <section aria-labelledby={`${id}-t`} className="bg-sol">
          <div className="mx-auto max-w-3xl px-5 pt-10 pb-12 sm:px-8 sm:pt-14">
            <p className="text-lg">
              Hola, {nombre}. Esta es tu instalación en {c.colonia}.
            </p>
            <h1
              id={`${id}-t`}
              className="mt-2 font-letrero text-[2.6rem] leading-[1.02] font-bold text-balance first-letter:uppercase sm:text-6xl"
            >
              {titulo}
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed">{queSigue(c, hoy)}</p>
            {ahora && <Progreso pasos={pasos} />}
            {c.etapa === "generando" && c.fechas.medidor && (
              <Generando c={c} hoy={hoy} desde={c.fechas.medidor} />
            )}
            {c.etapa === "generando" && <ReciboYLimpieza c={c} hoy={hoy} />}
          </div>
        </section>

        <section aria-labelledby={`${id}-p`} className="bg-caliche">
          <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
            <h2 id={`${id}-p`} className="font-letrero text-3xl leading-none font-bold sm:text-4xl">
              Paso a paso
            </h2>
            <p className="mt-2 text-[15px] text-tinta-suave">
              Se actualiza sola cada vez que avanzamos; no hace falta preguntar.
            </p>
            <ol className="mt-8">
              {pasos.map((p, i) => (
                <Paso key={p.hito} p={p} ultimo={i === pasos.length - 1} hoy={hoy} />
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby={`${id}-s`} className="bg-caliche">
          <div className="mx-auto max-w-3xl px-5 pb-12 sm:px-8">
            <div className="rounded-sm bg-white p-5 shadow-[6px_6px_0_var(--color-tinta)] sm:p-7">
              <h2 id={`${id}-s`} className="font-letrero text-2xl font-bold">
                Tu sistema
              </h2>
              <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 text-[15px] sm:grid-cols-4">
                <Dato nombre="Paneles" valor={String(c.paneles)} nota={`de ${PANEL.watts} W`} />
                <Dato
                  nombre="Potencia"
                  valor={`${kwp.toFixed(2)} kWp`}
                  nota={`${numero(sim.generacionAnual)} kWh al año`}
                />
                <Dato nombre="Precio" valor={pesos(c.precio)} nota="Con IVA y trámite" />
                <Dato
                  nombre="Recibo jul–ago"
                  valor={pesosRedondos(julio)}
                  nota={`Antes ${pesosRedondos(c.pago)}`}
                />
              </dl>
            </div>
          </div>
        </section>

        <Acciones c={c} datos={datos} />
      </main>
    </>
  );
}

/** Cuántos pasos van, en una barra de un segmento por paso. */
function Progreso({ pasos }: { pasos: PasoCliente[] }) {
  const n = pasos.findIndex((p) => p.estado === "ahora") + 1;
  return (
    <div className="mt-8 max-w-xl">
      <p className="text-[15px] font-semibold">
        Paso {n} de {pasos.length}
      </p>
      <div aria-hidden className="mt-2 flex gap-1">
        {pasos.map((p) => (
          <span
            key={p.hito}
            className={`h-2.5 flex-1 rounded-[3px] ${
              p.estado === "hecho" ? "bg-tinta" : p.estado === "ahora" ? "bg-tinta/45" : "bg-white/60"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function Dato({ nombre, valor, nota }: { nombre: string; valor: string; nota: string }) {
  return (
    <div>
      <dt className="text-tinta-suave">{nombre}</dt>
      <dd className="cifras font-letrero text-2xl leading-tight font-bold">{valor}</dd>
      <dd className="text-[14px] text-tinta-suave">{nota}</dd>
    </div>
  );
}

const ESTADO: Record<PasoCliente["estado"], string> = { hecho: "Listo", ahora: "En curso", falta: "Falta" };

function Paso({ p, ultimo, hoy }: { p: PasoCliente; ultimo: boolean; hoy: string }) {
  const programado = p.estado === "ahora" && p.dia && p.dia >= hoy;
  return (
    <li className={`relative grid grid-cols-[2rem_1fr] gap-x-4 ${ultimo ? "" : "pb-7"}`}>
      {!ultimo && (
        <span
          aria-hidden
          className={`absolute top-8 bottom-0 left-[calc(1rem-1px)] w-0.5 ${p.estado === "hecho" ? "bg-verde" : "bg-caliche-oscuro"}`}
        />
      )}
      <span
        aria-hidden
        className={`relative mt-0.5 grid size-8 place-items-center rounded-full border-2 ${
          p.estado === "hecho"
            ? "border-verde bg-verde text-white"
            : p.estado === "ahora"
              ? "border-tinta bg-sol"
              : "border-caliche-oscuro bg-caliche"
        }`}
      >
        {p.estado === "hecho" && (
          <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="m3.5 8.5 3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        {p.estado === "ahora" && (
          <span className="size-3 rounded-full bg-tinta motion-safe:animate-[latido_2s_ease-in-out_infinite]" />
        )}
      </span>
      <div className={p.estado === "falta" ? "text-tinta-suave" : ""}>
        <p className="flex flex-wrap items-baseline gap-x-3">
          <span className={`text-lg font-semibold ${p.estado === "falta" ? "" : "text-tinta"}`}>
            {p.nombre}
          </span>
          <span className="sr-only">{ESTADO[p.estado]}</span>
          {p.estado === "hecho" && p.dia && (
            <span className="cifras text-[15px] text-tinta-suave">{fechaCorta(p.dia)}</span>
          )}
          {programado && (
            <span className="text-[15px] font-semibold first-letter:uppercase">{fechaLarga(p.dia!)}</span>
          )}
        </p>
        <p className="mt-0.5 text-[15px] leading-relaxed">{p.detalle}</p>
      </div>
    </li>
  );
}

/** La hora de Hermosillo con fracción: 14:30 → 14.5. */
function horasAhora(): number {
  const partes = new Intl.DateTimeFormat("en-GB", {
    timeZone: ZONA,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const v = (t: string) => Number(partes.find((x) => x.type === t)?.value ?? 0);
  return v("hour") + v("minute") / 60 + v("second") / 3600;
}

/**
 * Lo que llevan hoy los paneles, que sube mientras la página está abierta, y
 * lo que llevan desde que cambió el medidor. Son estimados del mismo cálculo
 * de la propuesta, no una lectura del inversor.
 */
function Generando({ c, hoy, desde }: { c: Cliente; hoy: string; desde: string }) {
  const [horas, setHoras] = useState<number | null>(null);
  useEffect(() => {
    const tic = () => setHoras(horasAhora());
    tic();
    const t = setInterval(tic, 4000);
    return () => clearInterval(t);
  }, []);

  // De madrugada todavía no hay sol: se enseña lo que generaron ayer.
  const madrugada = horas !== null && horas < 6;
  const deHoy = kwhDelDia(c.paneles, hoy) * parteDelDia(horas ?? 0);
  const delDia = madrugada ? kwhDelDia(c.paneles, sumarDias(hoy, -1)) : deHoy;
  const antes = kwhDesde(c.paneles, desde, hoy);
  const sim = simular(c.pago, c.tarifa, c.paneles);
  const ahorroPorKwh = retorno(sim, c.paneles).ahorroPrimerAnio / sim.generacionAnual;
  const total = antes + deHoy;
  const de = useCuenta(total * ahorroPorKwh);
  const hoyCuenta = useCuenta(delDia, 1);

  return (
    <div className="mt-8 grid gap-6 border-t-2 border-tinta pt-6 sm:grid-cols-2">
      <div>
        <p className="text-[15px]">
          {madrugada
            ? "Ayer tus paneles generaron"
            : horas !== null && horas >= 19
              ? "Hoy tus paneles generaron"
              : "Hoy tus paneles llevan"}
        </p>
        <p className="cifras font-letrero text-6xl leading-none font-black sm:text-7xl">
          {horas === null
            ? "…"
            : hoyCuenta.toLocaleString("es-MX", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
          <span className="ml-2 text-3xl font-bold">kWh</span>
        </p>
        <p className="mt-1 text-[14px] text-tinta-suave">
          {madrugada
            ? "Hoy empiezan cuando salga el sol, cerca de las 6."
            : horas !== null && horas >= 19
              ? "El sol ya se metió; mañana siguen. Es un estimado."
              : "Sube mientras haya sol. Es un estimado."}
        </p>
      </div>
      <div>
        <p className="text-[15px]">Lo que ya no le pagaste a CFE desde el {fechaCorta(desde)}</p>
        <p className="cifras font-letrero text-6xl leading-none font-black text-verde sm:text-7xl">
          {pesos(de)}
        </p>
        <p className="mt-1 text-[14px] text-tinta-suave">{numero(total)} kWh generados.</p>
      </div>
    </div>
  );
}

/** Sube de 0 a `valor` al abrir la página; después sigue al valor sin animar. */
function useCuenta(valor: number, decimales = 0): number {
  const [inicio] = useState(() => (typeof performance === "undefined" ? 0 : performance.now()));
  const [ahora, setAhora] = useState(inicio);
  const [quieto] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const DURA = 1100;
  const transcurrido = ahora - inicio;
  useEffect(() => {
    if (quieto || transcurrido >= DURA) return;
    const r = requestAnimationFrame((t) => setAhora(t));
    return () => cancelAnimationFrame(r);
  }, [quieto, transcurrido]);
  if (quieto || transcurrido >= DURA) return valor;
  const x = Math.min(1, transcurrido / DURA);
  const f = 10 ** decimales;
  return Math.round(valor * (1 - (1 - x) ** 3) * f) / f;
}

/** El primer recibo con paneles y la siguiente limpieza. */
function ReciboYLimpieza({ c, hoy }: { c: Cliente; hoy: string }) {
  const limpieza = proximaLimpieza(c);
  const sim = simular(c.pago, c.tarifa, c.paneles);
  const r = c.primerRecibo;
  const b = r ? bimestreDelRecibo(r.dia) : 0;
  return (
    <dl className="mt-8 grid gap-6 border-t-2 border-tinta pt-6 sm:grid-cols-2">
      <div>
        <dt className="text-[15px]">
          {r ? `Tu primer recibo con paneles (${BIMESTRES[b]})` : "Tu primer recibo con paneles"}
        </dt>
        <dd className="mt-1 text-[15px] leading-relaxed">
          {r ? (
            <>
              <span className="cifras font-letrero text-4xl font-black text-verde">{pesos(r.monto)}</span>
              <span className="block text-tinta-suave">
                Sin paneles habría sido de unos {pesosRedondos(sim.bimestres[b].antes)}.
              </span>
            </>
          ) : (
            "Llega al cerrar el bimestre. Cuando lo tengas, mándanos una foto y lo comparamos con lo que estimamos."
          )}
        </dd>
      </div>
      {limpieza && (
        <div>
          <dt className="text-[15px]">Siguiente limpieza</dt>
          <dd className="mt-1 text-[15px] leading-relaxed">
            <span className="font-letrero text-4xl font-black first-letter:uppercase">
              {limpieza < hoy ? "Ya toca" : fechaCorta(limpieza)}
            </span>
            <span className="block text-tinta-suave">
              Cada seis meses lavamos los paneles y revisamos el inversor; te escribimos antes.
            </span>
          </dd>
        </div>
      )}
    </dl>
  );
}

function Acciones({ c, datos }: { c: Cliente; datos: DatosPanel }) {
  const id = useId();
  const nombre = primerNombre(c.nombre);
  const duda = enlaceWhatsApp(`Hola, soy ${c.nombre}, de la instalación en ${c.colonia}. Tengo una duda: `);
  const enlace = `${window.location.origin}/?r=${c.id}`;
  const recomendar =
    `Yo puse paneles con ${negocio.nombre} y mi recibo de luz bajó a casi nada. ` +
    `Escribe lo que pagas de luz y te dicen cuántos necesitas y en cuánto se pagan: ${enlace}`;
  const recomienda = c.etapa === "cfe" || c.etapa === "generando";
  const lista = recomendados(datos, c.id);
  const firmaron = lista.filter((r) => r.firmo).length;

  return (
    <section aria-labelledby={`${id}-t`} className="bg-tinta text-caliche">
      <div className="mx-auto grid max-w-3xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-2">
        <div>
          <h2 id={`${id}-t`} className="font-letrero text-3xl leading-none font-bold text-sol">
            ¿Tienes una duda, {nombre}?
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed">
            Te contesta la misma persona que lleva tu instalación. {negocio.horario}.
          </p>
          <a
            href={duda}
            target="_blank"
            rel="noopener"
            className="mt-5 inline-flex min-h-12 items-center rounded-full bg-sol px-6 font-semibold text-tinta"
          >
            Escribir por WhatsApp
          </a>
        </div>
        {recomienda && (
          <div>
            <h2 className="font-letrero text-3xl leading-none font-bold text-sol">
              ¿Alguien que conozcas paga mucho de luz?
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed">
              Pásale tu enlace. Si instala con nosotros, te bonificamos {pesos(BONO_RECOMENDACION)} en tu
              mantenimiento.
            </p>
            {lista.length > 0 && (
              <p className="mt-3 rounded-md border border-sol/50 px-4 py-3 text-[15px] leading-relaxed">
                Llevas {lista.length} {lista.length === 1 ? "recomendación" : "recomendaciones"}
                {firmaron
                  ? `: ${firmaron} ya ${firmaron === 1 ? "firmó" : "firmaron"} y tienes ${pesos(firmaron * BONO_RECOMENDACION)} de bono.`
                  : ". Te avisamos en cuanto firmen."}
              </p>
            )}
            <a
              href={`https://wa.me/?text=${encodeURIComponent(recomendar)}`}
              target="_blank"
              rel="noopener"
              className="mt-5 inline-flex min-h-12 items-center rounded-full border-2 border-sol px-6 font-semibold text-sol"
            >
              Recomendar por WhatsApp
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
