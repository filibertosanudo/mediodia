"use client";

import { useId } from "react";
import { PAGO_MAXIMO, PAGO_MINIMO, useCalculo } from "@/components/Calculo";
import { BIMESTRES, pesos, pesosRedondos, type Tarifa } from "@/lib/tarifa";

const soloDigitos = (s: string) => Number(s.replace(/\D/g, "").slice(0, 6)) || 0;
const conComas = (n: number) => (n ? n.toLocaleString("es-MX") : "");

export function aniosYMeses(anios: number): string {
  const total = Math.round(anios * 2) / 2;
  if (total < 1) return "menos de un año";
  const enteros = Math.floor(total);
  const medio = total - enteros >= 0.5;
  if (enteros === 1) return medio ? "un año y medio" : "un año";
  return `${enteros} años${medio ? " y medio" : ""}`;
}

/**
 * El inicio es la pregunta que hace cualquier instalador por teléfono:
 * ¿cuánto pagas de luz? La cifra se escribe en grande y la respuesta cambia
 * mientras se escribe.
 */
export default function Inicio() {
  const { pago, setPago, tarifa, setTarifa, paneles, sim, ret } = useCalculo();
  const id = useId();
  const fueraDeRango = pago > 0 && (pago < PAGO_MINIMO || pago > PAGO_MAXIMO);
  const julioDespues = sim.bimestres[3].despues;
  const regresaA1F = tarifa === "DAC" && sim.tarifaDespues === "1F";

  return (
    <section id="inicio" aria-labelledby={`${id}-pregunta`} className="bg-sol">
      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-12 px-5 pt-10 pb-16 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:pt-16 lg:pb-24">
        <div>
          <h1
            id={`${id}-pregunta`}
            className="max-w-[20ch] font-letrero text-[2.6rem] leading-[1.02] font-bold text-balance sm:text-6xl"
          >
            <label htmlFor={`${id}-pago`}>¿Cuánto pagaste de luz en julio y agosto?</label>
          </h1>

          <div className="mt-6 flex items-end gap-2 sm:gap-3">
            <span aria-hidden className="pb-2 font-letrero text-6xl leading-none font-extrabold sm:text-8xl">
              $
            </span>
            <input
              id={`${id}-pago`}
              inputMode="numeric"
              autoComplete="off"
              value={conComas(pago)}
              onChange={(e) => setPago(soloDigitos(e.target.value))}
              aria-describedby={`${id}-ayuda`}
              className="campo-cifra cifras font-letrero text-[5.5rem] leading-[0.9] font-black sm:text-[9.5rem]"
            />
          </div>
          <p id={`${id}-ayuda`} className="mt-3 text-[15px] text-tinta-suave">
            {fueraDeRango
              ? `Escribe una cantidad entre ${pesos(PAGO_MINIMO)} y ${pesos(PAGO_MAXIMO)}.`
              : "El total de tu recibo de CFE del bimestre más caro, con IVA."}
          </p>

          <fieldset className="mt-6">
            <legend className="text-[15px] font-semibold">Tu recibo dice tarifa</legend>
            <div className="mt-2 flex gap-2">
              {(["1F", "DAC"] as Tarifa[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={tarifa === t}
                  onClick={() => setTarifa(t)}
                  className={`min-h-11 rounded-full border-2 border-tinta px-5 font-semibold ${
                    tarifa === t ? "bg-tinta text-sol" : "hover:bg-sol-claro"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </fieldset>

          <div aria-live="polite" className="mt-10 max-w-xl border-t-2 border-tinta pt-6">
            <p className="font-letrero text-3xl leading-tight font-bold sm:text-[2.6rem]">
              Con {paneles} paneles ese recibo sería de{" "}
              <span className="cifras whitespace-nowrap">{pesosRedondos(julioDespues)}</span>.
            </p>
            <p className="mt-3 text-lg leading-relaxed">
              Instalados cuestan <strong className="cifras">{pesos(ret.precio)}</strong>
              {ret.recuperacion !== null ? (
                <>
                  {" "}
                  y se pagan solos en <strong>{aniosYMeses(ret.recuperacion)}</strong> con lo que dejas de
                  pagarle a CFE.
                </>
              ) : (
                <>. Con un recibo tan bajo, el ahorro no alcanza a pagarlos en 25 años.</>
              )}
              {regresaA1F && " Además, al bajar tu consumo CFE te regresa de DAC a tarifa 1F."}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#propuesta"
              className="inline-flex min-h-12 items-center rounded-full bg-tinta px-6 font-semibold text-sol hover:bg-celda"
            >
              Ver la propuesta completa
            </a>
            <a
              href="#visita"
              className="inline-flex min-h-12 items-center rounded-full border-2 border-tinta px-6 font-semibold hover:bg-sol-claro"
            >
              Agendar visita técnica gratis
            </a>
          </div>

          <ul className="mt-8 grid max-w-xl gap-x-6 gap-y-2.5 text-[15px] sm:grid-cols-2">
            {[
              "Visita técnica sin costo ni compromiso",
              "Nosotros hacemos el trámite con CFE",
              "25 años de garantía en los paneles",
              "Ves en qué va tu instalación desde el celular",
            ].map((t) => (
              <li key={t} className="flex gap-2.5">
                <svg
                  viewBox="0 0 16 16"
                  aria-hidden
                  className="mt-0.5 size-4 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="m3.5 8.5 3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <TuAnio />
      </div>
    </section>
  );
}

/** Los seis recibos del año, hoy y con paneles. */
function TuAnio() {
  const { sim } = useCalculo();
  const mayor = Math.max(...sim.bimestres.map((b) => b.antes));

  return (
    <figure className="self-start rounded-sm bg-white px-5 py-6 shadow-[6px_6px_0_var(--color-tinta)] sm:px-7">
      <figcaption className="font-letrero text-2xl font-bold">Tus recibos de un año</figcaption>
      <p className="mt-1 text-[15px] text-tinta-suave">Estimados a partir del de julio y agosto.</p>
      <table className="mt-5 w-full border-collapse text-[15px]">
        <thead>
          <tr className="text-left text-tinta-suave">
            <th scope="col" className="pb-2 font-normal">
              Bimestre
            </th>
            <th scope="col" className="pb-2 font-normal">
              <span className="sr-only">Comparación</span>
            </th>
            <th scope="col" className="pb-2 text-right font-normal">
              Hoy
            </th>
            <th scope="col" className="pb-2 pl-3 text-right font-normal">
              Con paneles
            </th>
          </tr>
        </thead>
        <tbody>
          {sim.bimestres.map((b, i) => (
            <tr key={BIMESTRES[i]} className="border-t border-caliche-oscuro">
              <th scope="row" className="py-2.5 pr-3 text-left font-semibold whitespace-nowrap">
                {BIMESTRES[i]}
              </th>
              <td className="w-full py-2.5" aria-hidden>
                <div className="relative h-3">
                  <div
                    className="absolute inset-y-0 left-0 rounded-r-[3px] bg-tinta transition-[width] duration-300 motion-reduce:transition-none"
                    style={{ width: `${(b.antes / mayor) * 100}%` }}
                  />
                  <div
                    className="absolute inset-y-0 left-0 rounded-r-[3px] bg-verde transition-[width] duration-300 motion-reduce:transition-none"
                    style={{ width: `${Math.max(1, (b.despues / mayor) * 100)}%` }}
                  />
                </div>
              </td>
              <td className="cifras py-2.5 pl-3 text-right whitespace-nowrap">{pesosRedondos(b.antes)}</td>
              <td className="cifras py-2.5 pl-3 text-right font-semibold whitespace-nowrap text-verde">
                {pesosRedondos(b.despues)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-tinta">
            <th scope="row" className="pt-3 text-left font-semibold">
              Al año
            </th>
            <td />
            <td className="cifras pt-3 pl-3 text-right font-semibold whitespace-nowrap">
              {pesosRedondos(sim.antesAnual)}
            </td>
            <td className="cifras pt-3 pl-3 text-right font-bold whitespace-nowrap text-verde">
              {pesosRedondos(sim.despuesAnual)}
            </td>
          </tr>
        </tfoot>
      </table>
      <p className="mt-4 flex items-center gap-4 text-[14px] text-tinta-suave">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-2.5 w-4 rounded-sm bg-tinta" /> Hoy
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-2.5 w-4 rounded-sm bg-verde" /> Con paneles
        </span>
      </p>
      <DacMedidor />
    </figure>
  );
}

/** Qué tan cerca está la casa del límite de DAC. */
function DacMedidor() {
  const { sim, tarifa } = useCalculo();
  if (tarifa === "DAC") {
    return (
      <p className="mt-5 border-t border-caliche-oscuro pt-4 text-[15px] leading-relaxed">
        En DAC pagas cada kWh a unos $6.80 con IVA, más de siete veces lo que cuesta en los primeros escalones
        de la 1F. Bajando tu consumo con paneles, CFE te regresa a 1F después de un año.
      </p>
    );
  }
  const parte = Math.min(1, sim.haciaDac);
  const cerca = sim.haciaDac >= 0.8;
  return (
    <div className="mt-5 border-t border-caliche-oscuro pt-4">
      <p className="text-[15px] leading-relaxed">
        Gastas en promedio{" "}
        <strong className="cifras">{Math.round(sim.promedioMensual).toLocaleString("es-MX")} kWh</strong> al
        mes. Si pasas de 2,500, CFE te cambia a tarifa DAC y el recibo se multiplica.
      </p>
      <div className="mt-3 h-2 rounded-full bg-caliche-oscuro" aria-hidden>
        <div
          className={`h-2 rounded-full ${cerca ? "bg-rojo" : "bg-tinta"}`}
          style={{ width: `${parte * 100}%` }}
        />
      </div>
      <p className={`mt-1.5 text-[14px] ${cerca ? "font-semibold text-rojo" : "text-tinta-suave"}`}>
        {cerca
          ? "Estás cerca del límite de DAC."
          : `Vas en el ${Math.round(parte * 100)} % del límite de DAC.`}
      </p>
    </div>
  );
}
