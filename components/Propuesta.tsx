"use client";

import { useId, useState } from "react";
import { enlaceDelCalculo, useCalculo } from "@/components/Calculo";
import { aniosYMeses } from "@/components/Inicio";
import {
  mensualidad,
  numero,
  PANEL,
  PLAZOS,
  pesos,
  pesosRedondos,
  TASA_FINANCIAMIENTO,
  type Plazo,
} from "@/lib/tarifa";

export default function Propuesta() {
  const { paneles, setPaneles, recomendados, movidos, sim, ret } = useCalculo();
  const id = useId();
  const maximo = Math.max(recomendados + 8, Math.ceil(recomendados * 1.5));
  const kwp = (paneles * PANEL.watts) / 1000;
  const cubre = Math.min(1, sim.generacionAnual / sim.consumoAnual);

  return (
    <section id="propuesta" aria-labelledby={`${id}-t`} className="scroll-mt-4 bg-caliche">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <h2 id={`${id}-t`} className="font-letrero text-4xl leading-none font-bold sm:text-5xl">
          Tu propuesta
        </h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-tinta-suave">
          Recomendamos los paneles que bajan tu recibo al mínimo que cobra CFE. Si quieres invertir menos,
          mueve la cantidad: con menos paneles ahorras menos, pero se pagan igual de rápido o más.
        </p>

        <div className="mt-10 grid gap-x-12 gap-y-6 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <label
              htmlFor={`${id}-paneles`}
              className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"
            >
              <span className="font-letrero text-[2.6rem] leading-none font-bold whitespace-nowrap">
                <span className="cifras">{paneles}</span> {paneles === 1 ? "panel" : "paneles"}
              </span>
              <span className="text-[15px] text-tinta-suave">
                {kwp.toFixed(2)} kWp, {Math.round(cubre * 100)} % de lo que gastas
              </span>
            </label>
            <input
              id={`${id}-paneles`}
              type="range"
              min={1}
              max={maximo}
              value={paneles}
              onChange={(e) => setPaneles(Number(e.target.value))}
              aria-valuetext={`${paneles} paneles`}
              className="deslizador mt-3"
            />
            <p className="flex flex-wrap items-center justify-between gap-2 text-[15px]">
              <span className="text-tinta-suave">
                Recomendados para tu recibo: <strong className="text-tinta">{recomendados}</strong>
              </span>
              {movidos && (
                <button
                  type="button"
                  onClick={() => setPaneles(null)}
                  className="min-h-11 font-semibold underline decoration-2 underline-offset-4"
                >
                  Volver a {recomendados}
                </button>
              )}
            </p>

            <dl className="mt-8 grid grid-cols-2 border-t-2 border-tinta">
              <Cifra nombre="Precio instalado" valor={pesos(ret.precio)} nota="Con IVA y trámite ante CFE" />
              <Cifra
                nombre="Se pagan solos en"
                valor={ret.recuperacion === null ? "Más de 25 años" : aniosYMeses(ret.recuperacion)}
                nota="Con lo que dejas de pagar de luz"
              />
              <Cifra
                nombre="Ahorro el primer año"
                valor={pesosRedondos(ret.ahorroPrimerAnio)}
                nota={`${pesosRedondos(ret.ahorroPrimerAnio / 12)} al mes en promedio`}
              />
              <Cifra
                nombre="Ganancia en 25 años"
                valor={pesosRedondos(Math.max(0, ret.neto25))}
                nota="Ya descontado lo que costaron"
              />
            </dl>
            <p className="mt-4 text-[15px] leading-relaxed text-tinta-suave">
              Generan unos {numero(sim.generacionAnual)} kWh al año y evitan {ret.co2Anual.toFixed(1)}{" "}
              toneladas de CO₂, lo que emiten unos {Math.max(1, Math.round(ret.co2Anual / 2.1))} autos en un
              año.
            </p>
            <Compartir />
            <Financiamiento />
          </div>

          <div className="self-start lg:sticky lg:top-6">
            <Grafica />
          </div>
        </div>
      </div>
    </section>
  );
}

function Cifra({ nombre, valor, nota }: { nombre: string; valor: string; nota: string }) {
  return (
    <div className="border-b border-caliche-oscuro py-4 pr-4 odd:border-r odd:pr-4 even:pl-4">
      <dt className="text-[15px] text-tinta-suave">{nombre}</dt>
      <dd className="cifras mt-1 font-letrero text-3xl leading-tight font-bold">{valor}</dd>
      <dd className="mt-0.5 text-[14px] text-tinta-suave">{nota}</dd>
    </div>
  );
}

const ANCHO = 560;
const ALTO = 260;
const M = { arriba: 16, derecha: 16, abajo: 32, izquierda: 56 };

/** Lo ahorrado año con año contra lo que costaron: donde se cruzan, ya se pagaron. */
function Grafica() {
  const { ret } = useCalculo();
  const id = useId();
  const [anio, setAnio] = useState<number | null>(null);

  const tope = Math.max(ret.precio * 1.15, ret.acumulado[24]);
  const x = (a: number) => M.izquierda + (a / 25) * (ANCHO - M.izquierda - M.derecha);
  const y = (v: number) => ALTO - M.abajo - (v / tope) * (ALTO - M.arriba - M.abajo);
  const puntos = [0, ...ret.acumulado].map((v, a) => `${x(a).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const paso = tope > 2_000_000 ? 1_000_000 : tope > 800_000 ? 250_000 : tope > 300_000 ? 100_000 : 50_000;
  const marcas = Array.from({ length: Math.floor(tope / paso) + 1 }, (_, i) => i * paso);
  const enMiles = (v: number) => (v >= 1_000_000 ? `$${v / 1_000_000} M` : `$${v / 1000} mil`);

  const mover = (e: React.PointerEvent<SVGSVGElement>) => {
    const caja = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - caja.left) / caja.width) * ANCHO;
    const a = Math.round(((px - M.izquierda) / (ANCHO - M.izquierda - M.derecha)) * 25);
    setAnio(a >= 1 && a <= 25 ? a : null);
  };

  return (
    <figure>
      <figcaption id={`${id}-t`} className="font-letrero text-2xl font-bold">
        Lo que ahorras contra lo que pagaste
      </figcaption>
      <p className="mt-1 text-[15px] text-tinta-suave">
        Suponiendo que la luz sube 4 % al año y los paneles pierden 0.5 % de rendimiento al año.
      </p>
      <div className="relative mt-4">
        <svg
          viewBox={`0 0 ${ANCHO} ${ALTO}`}
          className="w-full touch-pan-y"
          role="img"
          aria-labelledby={`${id}-t`}
          aria-describedby={`${id}-d`}
          onPointerMove={mover}
          onPointerLeave={() => setAnio(null)}
        >
          {marcas.map((v) => (
            <g key={v}>
              <line x1={M.izquierda} x2={ANCHO - M.derecha} y1={y(v)} y2={y(v)} stroke="#dfe2d9" />
              <text x={M.izquierda - 8} y={y(v) + 4} textAnchor="end" fontSize="12" fill="#4b5468">
                {v === 0 ? "$0" : enMiles(v)}
              </text>
            </g>
          ))}
          {[0, 5, 10, 15, 20, 25].map((a) => (
            <text
              key={a}
              x={x(a)}
              y={ALTO - 10}
              textAnchor={a === 0 ? "start" : a === 25 ? "end" : "middle"}
              fontSize="12"
              fill="#4b5468"
            >
              {a === 0 ? "Hoy" : `Año ${a}`}
            </text>
          ))}
          <line
            x1={M.izquierda}
            x2={ANCHO - M.derecha}
            y1={y(ret.precio)}
            y2={y(ret.precio)}
            stroke="#b3301a"
            strokeWidth="2"
            strokeDasharray="6 5"
          />
          <text x={ANCHO - M.derecha} y={y(ret.precio) - 8} textAnchor="end" fontSize="13" fill="#172033">
            Lo que costaron: {pesos(ret.precio)}
          </text>
          <polyline points={puntos} fill="none" stroke="#1f6b45" strokeWidth="2.5" strokeLinejoin="round" />
          {ret.recuperacion !== null && ret.recuperacion <= 25 && (
            <g>
              <circle
                cx={x(ret.recuperacion)}
                cy={y(ret.precio)}
                r="6"
                fill="#ffc629"
                stroke="#172033"
                strokeWidth="2.5"
              />
              <text
                x={x(ret.recuperacion) + (ret.recuperacion > 18 ? -10 : 10)}
                y={y(ret.precio) + 22}
                textAnchor={ret.recuperacion > 18 ? "end" : "start"}
                fontSize="13"
                fontWeight="700"
                fill="#172033"
              >
                Aquí ya se pagaron
              </text>
            </g>
          )}
          {anio !== null && (
            <g pointerEvents="none">
              <line
                x1={x(anio)}
                x2={x(anio)}
                y1={M.arriba}
                y2={ALTO - M.abajo}
                stroke="#172033"
                strokeWidth="1"
              />
              <circle
                cx={x(anio)}
                cy={y(ret.acumulado[anio - 1])}
                r="5"
                fill="#1f6b45"
                stroke="#fff"
                strokeWidth="2"
              />
            </g>
          )}
        </svg>
        {anio !== null && (
          <div
            className="pointer-events-none absolute top-0 rounded-sm bg-tinta px-3 py-2 text-[14px] text-white"
            style={{
              left: `${(x(anio) / ANCHO) * 100}%`,
              transform: anio > 17 ? "translateX(calc(-100% - 10px))" : "translateX(10px)",
            }}
          >
            <span className="block font-semibold">Año {anio}</span>
            <span className="cifras block">Ahorrado: {pesosRedondos(ret.acumulado[anio - 1])}</span>
          </div>
        )}
      </div>
      <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[14px] text-tinta-suave">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-[3px] w-5 bg-verde" /> Ahorro acumulado
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-0 w-5 border-t-2 border-dashed border-rojo" /> Lo que costaron
        </span>
      </p>
      <details id={`${id}-d`} className="mt-3 text-[15px]">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold underline decoration-2 underline-offset-4">
          Ver en tabla
        </summary>
        <table className="mt-2 w-full max-w-sm">
          <thead>
            <tr className="text-left text-tinta-suave">
              <th scope="col" className="py-1 font-normal">
                Año
              </th>
              <th scope="col" className="py-1 text-right font-normal">
                Ahorro acumulado
              </th>
            </tr>
          </thead>
          <tbody>
            {[1, 3, 5, 10, 15, 20, 25].map((a) => (
              <tr key={a} className="border-t border-caliche-oscuro">
                <td className="py-1">{a}</td>
                <td className="cifras py-1 text-right">{pesosRedondos(ret.acumulado[a - 1])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

function Financiamiento() {
  const { ret } = useCalculo();
  const id = useId();
  const [plazo, setPlazo] = useState<Plazo>(36);
  const pago = mensualidad(ret.precio, plazo, TASA_FINANCIAMIENTO);
  const ahorroMes = ret.ahorroPrimerAnio / 12;
  const conviene = pago <= ahorroMes;

  return (
    <div className="mt-10 border-t-2 border-tinta pt-6">
      <h3 id={`${id}-t`} className="font-letrero text-2xl font-bold">
        A meses
      </h3>
      <div role="group" aria-labelledby={`${id}-t`} className="mt-3 flex flex-wrap gap-2">
        {PLAZOS.map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={plazo === p}
            onClick={() => setPlazo(p)}
            className={`min-h-11 rounded-full border-2 border-tinta px-4 font-semibold ${
              plazo === p ? "bg-tinta text-sol" : "hover:bg-white"
            }`}
          >
            {p} meses
          </button>
        ))}
      </div>
      <p className="mt-5 text-lg leading-relaxed">
        Pagarías <strong className="cifras">{pesos(pago)}</strong> al mes durante {plazo} meses, sin enganche,
        a tasa fija de {(TASA_FINANCIAMIENTO * 100).toFixed(1)} % anual. Hoy dejas de pagarle a CFE unos{" "}
        <strong className="cifras">{pesosRedondos(ahorroMes)}</strong> al mes en promedio.
      </p>
      <p className={`mt-3 text-[15px] font-semibold ${conviene ? "text-verde" : ""}`}>
        {conviene
          ? "La mensualidad es menor que lo que ahorras: desde el primer mes te sobra dinero."
          : `Mientras pagas el crédito pones unos ${pesosRedondos(pago - ahorroMes)} al mes de tu bolsa; al terminar, los ${pesosRedondos(ahorroMes)} se quedan contigo.`}
      </p>
    </div>
  );
}

/** En una casa casi nunca decide una sola persona: el cálculo se manda tal cual. */
function Compartir() {
  const calculo = useCalculo();
  const [copiado, setCopiado] = useState(false);
  const { paneles, ret, pago } = calculo;

  const mensaje = () =>
    `Mira: con nuestro recibo de ${pesos(pago)} de julio y agosto, ${paneles} paneles solares costarían ` +
    `${pesos(ret.precio)} instalados` +
    (ret.recuperacion !== null ? ` y se pagarían solos en ${aniosYMeses(ret.recuperacion)}` : "") +
    `. Aquí está el cálculo: ${enlaceDelCalculo(calculo)}`;

  return (
    <div className="mt-8 rounded-md border-2 border-tinta bg-white p-5">
      <p className="font-letrero text-2xl leading-tight font-bold">¿Lo decides con alguien más?</p>
      <p className="mt-1 text-[15px] leading-relaxed text-tinta-suave">
        Mándale este cálculo: el enlace abre esta página con tu recibo y tus paneles.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() =>
            window.open(`https://wa.me/?text=${encodeURIComponent(mensaje())}`, "_blank", "noopener")
          }
          className="inline-flex min-h-11 items-center rounded-full bg-tinta px-5 font-semibold text-sol hover:bg-celda"
        >
          Mandar por WhatsApp
        </button>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(enlaceDelCalculo(calculo));
              setCopiado(true);
              setTimeout(() => setCopiado(false), 2500);
            } catch {
              // Sin permiso para el portapapeles: queda el botón de WhatsApp.
            }
          }}
          className="inline-flex min-h-11 items-center rounded-full border-2 border-tinta px-5 font-semibold hover:bg-caliche"
        >
          Copiar el enlace
        </button>
        <span role="status" className="text-[15px] font-semibold text-verde">
          {copiado ? "Enlace copiado" : ""}
        </span>
      </div>
    </div>
  );
}
