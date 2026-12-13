"use client";

import Link from "next/link";
import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { useCalculo } from "@/components/Calculo";
import { diaDeLaSemana, fechaLarga, hoyEnHermosillo, semanaCorta, sumarDias } from "@/lib/fechas";
import { COLONIAS, enlaceWhatsApp } from "@/lib/negocio";
import {
  guardarRecomendacionDeLaUrl,
  guardarSolicitud,
  leerRecomendacion,
  olvidarRecomendacion,
  type Solicitud,
  type Turno,
} from "@/lib/solicitudes";
import { pesos } from "@/lib/tarifa";

/** "6621234567" → "662 123 4567" */
const telefonoBonito = (d: string) => `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;

/** Los próximos seis días con visitas (de lunes a sábado), empezando mañana. */
function proximosDias(hoy: string): string[] {
  const dias: string[] = [];
  for (let d = sumarDias(hoy, 1); dias.length < 6; d = sumarDias(d, 1)) {
    if (diaDeLaSemana(d) !== 0) dias.push(d);
  }
  return dias;
}

const nada = () => () => {};
const useHoy = () => useSyncExternalStore(nada, hoyEnHermosillo, () => null);
const conRecomendacion = () => Boolean(leerRecomendacion());

const campo =
  "mt-1.5 block min-h-12 w-full rounded-md border-2 border-white/40 bg-white px-3 text-tinta aria-[invalid=true]:border-rojo";

export default function Visita() {
  const { pago, tarifa, paneles, recomendados, movidos, ret } = useCalculo();
  const id = useId();
  const hoy = useHoy();
  const dias = hoy ? proximosDias(hoy) : [];

  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [colonia, setColonia] = useState("");
  const [diaElegido, setDia] = useState<string | null>(null);
  const [turno, setTurno] = useState<Turno>("mañana");
  const [intentado, setIntentado] = useState(false);
  const [enviada, setEnviada] = useState<Solicitud | null>(null);

  // Quien llega con el enlace de un cliente lo trae guardado hasta que agenda.
  useEffect(guardarRecomendacionDeLaUrl, []);
  const recomendado = useSyncExternalStore(nada, conRecomendacion, () => false);

  const dia = diaElegido ?? dias[0] ?? null;
  const digitos = telefono.replace(/\D/g, "");
  const faltaNombre = intentado && !nombre.trim();
  const faltaTelefono = intentado && digitos.length !== 10;
  const faltaColonia = intentado && !colonia;

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    setIntentado(true);
    if (!nombre.trim() || digitos.length !== 10 || !colonia || !dia) return;

    const s = guardarSolicitud({
      nombre: nombre.trim(),
      telefono: digitos,
      colonia,
      dia,
      turno,
      pago,
      tarifa,
      paneles,
      precio: ret.precio,
      ...(leerRecomendacion() && { referido: leerRecomendacion()! }),
    });
    olvidarRecomendacion();
    const mensaje =
      `Hola, soy ${s.nombre}. Quiero agendar la visita técnica para paneles solares en ${colonia}, ` +
      `el ${fechaLarga(dia)} en la ${turno}. ` +
      `Mi recibo de julio y agosto fue de ${pesos(pago)} (tarifa ${tarifa}); ` +
      (movidos
        ? `en la calculadora elegí ${paneles} paneles por ${pesos(ret.precio)} (me recomendaba ${recomendados}).`
        : `la calculadora me recomendó ${paneles} paneles por ${pesos(ret.precio)}.`) +
      (s.referido ? " Me recomendó uno de sus clientes." : "");
    window.open(enlaceWhatsApp(mensaje), "_blank", "noopener");
    setEnviada(s);
  };

  return (
    <section id="visita" aria-labelledby={`${id}-t`} className="sobre-oscuro scroll-mt-4 bg-tinta text-white">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_1.2fr] lg:py-24">
        <div>
          <h2 id={`${id}-t`} className="font-letrero text-4xl leading-none font-bold text-sol sm:text-6xl">
            Agenda tu visita técnica
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-white/85">
            Un técnico revisa tu losa, tu tablero y tus últimos recibos, y en 48 horas te mandamos la
            propuesta por escrito con el precio final. Es gratis y dura unos 40 minutos.
          </p>
          {recomendado && !enviada && (
            <p className="mt-5 max-w-md rounded-md border-2 border-sol px-4 py-3 text-[15px] leading-relaxed">
              <strong className="text-sol">Te recomendó uno de nuestros clientes.</strong> Al agendar, tu
              visita llega con su nombre y le damos prioridad.
            </p>
          )}
          <dl className="mt-8 max-w-md border-t border-white/25 text-[15px]">
            <div className="flex justify-between gap-4 border-b border-white/25 py-3">
              <dt className="text-white/75">Tu recibo de julio y agosto</dt>
              <dd className="cifras font-semibold">{pesos(pago)}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-white/25 py-3">
              <dt className="text-white/75">Paneles</dt>
              <dd className="cifras font-semibold">{paneles}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-white/25 py-3">
              <dt className="text-white/75">Precio estimado</dt>
              <dd className="cifras font-semibold">{pesos(ret.precio)}</dd>
            </div>
          </dl>
          <p className="mt-3 max-w-md text-[14px] text-white/70">
            Estos datos van en tu mensaje, para que el técnico llegue preparado.
          </p>
        </div>

        {enviada ? (
          <div role="status" className="self-start rounded-md bg-sol p-7 text-tinta">
            <p className="font-letrero text-4xl leading-none font-bold">
              Listo, {enviada.nombre.split(" ")[0]}.
            </p>
            <p className="mt-4 text-lg leading-relaxed">
              Te abrimos WhatsApp con tu mensaje. Si no se abrió, no pasa nada: ya tenemos tu número y te
              escribimos al {telefonoBonito(enviada.telefono)} para confirmar la visita del{" "}
              <strong>{fechaLarga(enviada.dia)}</strong> en la {enviada.turno}.
            </p>
            <p className="mt-5 border-t-2 border-tinta pt-4 text-[15px] leading-relaxed">
              Esto es una demo: tu visita ya llegó al panel del instalador, con tu recibo y tus paneles.
            </p>
            <div className="mt-3 flex flex-wrap gap-x-6">
              <Link
                href={`/panel/clientes#${enviada.id}`}
                className="inline-flex min-h-11 items-center font-semibold underline decoration-2 underline-offset-4"
              >
                Verla en el panel del instalador
              </Link>
              <Link
                href={`/seguimiento/${enviada.id}`}
                className="inline-flex min-h-11 items-center font-semibold underline decoration-2 underline-offset-4"
              >
                Cómo la vas a seguir tú
              </Link>
              <button
                type="button"
                onClick={() => setEnviada(null)}
                className="min-h-11 font-semibold underline decoration-2 underline-offset-4"
              >
                Cambiar la fecha
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={enviar} noValidate className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor={`${id}-nombre`} className="font-semibold">
                  Tu nombre
                </label>
                <input
                  id={`${id}-nombre`}
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  autoComplete="name"
                  aria-invalid={faltaNombre}
                  aria-describedby={faltaNombre ? `${id}-nombre-e` : undefined}
                  className={campo}
                />
                {faltaNombre && (
                  <p id={`${id}-nombre-e`} className="mt-1.5 text-[15px] text-sol">
                    Escribe tu nombre para saber por quién preguntar.
                  </p>
                )}
              </div>
              <div>
                <label htmlFor={`${id}-tel`} className="font-semibold">
                  Tu WhatsApp
                </label>
                <input
                  id={`${id}-tel`}
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  inputMode="tel"
                  autoComplete="tel-national"
                  placeholder="662 123 4567"
                  aria-invalid={faltaTelefono}
                  aria-describedby={faltaTelefono ? `${id}-tel-e` : undefined}
                  className={`${campo} cifras`}
                />
                {faltaTelefono && (
                  <p id={`${id}-tel-e`} className="mt-1.5 text-[15px] text-sol">
                    Escribe los 10 dígitos de tu celular.
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor={`${id}-colonia`} className="font-semibold">
                Tu colonia
              </label>
              <select
                id={`${id}-colonia`}
                value={colonia}
                onChange={(e) => setColonia(e.target.value)}
                aria-invalid={faltaColonia}
                aria-describedby={faltaColonia ? `${id}-colonia-e` : undefined}
                className={campo}
              >
                <option value="">Elige tu colonia</option>
                {COLONIAS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              {faltaColonia && (
                <p id={`${id}-colonia-e`} className="mt-1.5 text-[15px] text-sol">
                  Elige tu colonia para mandarte al técnico más cercano.
                </p>
              )}
            </div>

            <fieldset>
              <legend className="font-semibold">¿Qué día te visitamos?</legend>
              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {hoy === null
                  ? Array.from({ length: 6 }, (_, i) => (
                      <span key={i} className="h-16 rounded-md border-2 border-white/20" />
                    ))
                  : dias.map((d) => (
                      <button
                        key={d}
                        type="button"
                        aria-pressed={dia === d}
                        onClick={() => setDia(d)}
                        className={`flex h-16 flex-col items-center justify-center rounded-md border-2 ${
                          dia === d ? "border-sol bg-sol text-tinta" : "border-white/40 hover:border-white"
                        }`}
                      >
                        <span aria-hidden className="text-[14px] capitalize">
                          {semanaCorta(d)}
                        </span>
                        <span aria-hidden className="cifras font-letrero text-2xl leading-none font-bold">
                          {Number(d.slice(8))}
                        </span>
                        <span className="sr-only">{fechaLarga(d)}</span>
                      </button>
                    ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="font-semibold">¿A qué hora?</legend>
              <div className="mt-2 flex gap-2">
                {(
                  [
                    ["mañana", "En la mañana, de 8 a 12"],
                    ["tarde", "En la tarde, de 12 a 6"],
                  ] as const
                ).map(([t, texto]) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={turno === t}
                    onClick={() => setTurno(t)}
                    className={`min-h-12 flex-1 rounded-md border-2 px-3 text-[15px] font-semibold ${
                      turno === t ? "border-sol bg-sol text-tinta" : "border-white/40 hover:border-white"
                    }`}
                  >
                    {texto}
                  </button>
                ))}
              </div>
            </fieldset>

            <button
              type="submit"
              className="min-h-14 w-full rounded-full bg-sol px-6 font-letrero text-2xl font-bold text-tinta hover:bg-sol-claro sm:w-auto"
            >
              Agendar por WhatsApp
            </button>
            <p className="text-[14px] text-white/70">
              Solo usamos tu número para coordinar la visita. Sin llamadas de venta.
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
