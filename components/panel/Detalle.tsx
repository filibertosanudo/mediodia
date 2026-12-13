"use client";

import { useId, useState } from "react";
import { aniosYMeses } from "@/components/Inicio";
import { EtiquetaEtapa, firma, primerNombre, telefonoBonito, whatsappA } from "@/components/panel/comun";
import { diasEntre, fechaLarga, fechaRelativa, sumarDias } from "@/lib/fechas";
import {
  agregarNota,
  marcarHito,
  marcarLimpieza,
  moverEtapa,
  programarInstalacion,
  registrarRecibo,
  usePanel,
} from "@/lib/panel/almacen";
import {
  bimestreDelRecibo,
  BONO_RECOMENDACION,
  enMinuscula,
  proximaLimpieza,
  recomendados,
  ETAPAS,
  HORARIO_VISITA,
  NOMBRE_ORIGEN,
  PASOS_CFE,
  type Cliente,
  type Etapa,
} from "@/lib/panel/datos";
import { BIMESTRES, PANEL, pesos, pesosRedondos, retorno, simular } from "@/lib/tarifa";

const boton =
  "inline-flex min-h-11 items-center justify-center rounded-full border-2 border-tinta px-5 font-semibold";

export default function Detalle({ c, hoy }: { c: Cliente; hoy: string }) {
  const id = useId();
  const sim = simular(c.pago, c.tarifa, c.paneles);
  const ret = retorno(sim, c.paneles);
  const nombre = primerNombre(c.nombre);

  return (
    <article aria-labelledby={`${id}-t`}>
      <h2 id={`${id}-t`} className="font-letrero text-4xl leading-none font-bold">
        {c.nombre}
      </h2>
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-tinta-suave">
        <EtiquetaEtapa etapa={c.etapa} />
        <span>{c.colonia}</span>
        <a
          href={`tel:+52${c.telefono}`}
          className="cifras font-semibold text-tinta underline underline-offset-4"
        >
          {telefonoBonito(c.telefono)}
        </a>
      </p>
      <p className="mt-1 text-[15px] text-tinta-suave">
        {NOMBRE_ORIGEN[c.origen]}
        {c.fechas.solicitud && `, ${fechaRelativa(c.fechas.solicitud, hoy)}`}
        {c.referidoPor && <QuienRecomendo id={c.referidoPor} />}
      </p>

      <dl className="mt-6 grid grid-cols-2 gap-x-4 border-y-2 border-tinta py-4 text-[15px] sm:grid-cols-4">
        <Dato nombre="Recibo jul–ago" valor={pesos(c.pago)} nota={`Tarifa ${c.tarifa}`} />
        <Dato
          nombre="Paneles"
          valor={String(c.paneles)}
          nota={`${((c.paneles * PANEL.watts) / 1000).toFixed(2)} kWp`}
        />
        <Dato nombre="Precio" valor={pesos(c.precio)} nota="Con IVA" />
        <Dato
          nombre="Se pagan en"
          valor={ret.recuperacion === null ? "+25 años" : aniosYMeses(ret.recuperacion)}
          nota={`${pesosRedondos(ret.ahorroPrimerAnio)} al año`}
        />
      </dl>

      <SiguientePaso
        c={c}
        hoy={hoy}
        nombre={nombre}
        ahorro={ret.ahorroPrimerAnio}
        recuperacion={ret.recuperacion}
      />

      {c.etapa !== "perdido" && <EnlaceSeguimiento c={c} nombre={nombre} />}

      {c.etapa === "generando" && <PrimerRecibo c={c} hoy={hoy} />}
      <Recomendaciones c={c} nombre={nombre} />

      {(c.etapa === "cfe" || c.etapa === "generando") && <TramiteCfe c={c} hoy={hoy} />}

      <CambiarEtapa c={c} />
      <Notas c={c} hoy={hoy} />
    </article>
  );
}

function Dato({ nombre, valor, nota }: { nombre: string; valor: string; nota: string }) {
  return (
    <div className="py-1">
      <dt className="text-tinta-suave">{nombre}</dt>
      <dd className="cifras font-letrero text-2xl leading-tight font-bold">{valor}</dd>
      <dd className="text-[14px] text-tinta-suave">{nota}</dd>
    </div>
  );
}

function SiguientePaso({
  c,
  hoy,
  nombre,
  ahorro,
  recuperacion,
}: {
  c: Cliente;
  hoy: string;
  nombre: string;
  ahorro: number;
  recuperacion: number | null;
}) {
  const id = useId();
  const datos = usePanel();
  const bono = datos ? recomendados(datos, c.id).filter((r) => r.firmo).length * BONO_RECOMENDACION : 0;
  const [diaInstalacion, setDiaInstalacion] = useState(c.fechas.instalacion ?? sumarDias(hoy, 7));
  const f = c.fechas;

  let titulo = "";
  let texto: React.ReactNode = null;
  let mensaje = "";
  let etiquetaMensaje = "";
  let accion: React.ReactNode = null;

  switch (c.etapa) {
    case "visita":
      titulo =
        f.visita && f.visita >= hoy
          ? `Visita ${fechaRelativa(f.visita, hoy)} ${HORARIO_VISITA[c.turnoVisita ?? "mañana"]}`
          : "Visita técnica";
      texto = "Revisar losa, tablero y los recibos del último año. Al volver, manda la propuesta.";
      etiquetaMensaje = "Confirmar la visita";
      mensaje = `Hola ${nombre}, te confirmo la visita técnica ${f.visita ? `el ${fechaLarga(f.visita)}` : ""} en la ${c.turnoVisita ?? "mañana"} en ${c.colonia}. Ten a la mano tus recibos de CFE del último año, por favor.${firma()}`;
      accion = (
        <button
          type="button"
          onClick={() => moverEtapa(c.id, "propuesta")}
          className={`${boton} bg-tinta text-sol`}
        >
          Visita hecha, propuesta enviada
        </button>
      );
      break;
    case "propuesta": {
      const dias = f.propuesta ? diasEntre(f.propuesta, hoy) : 0;
      titulo = dias >= 3 ? `Sin respuesta desde hace ${dias} días` : "Esperando respuesta";
      texto = "Si tiene dudas del precio, ofrécele el plazo a meses o menos paneles.";
      etiquetaMensaje = dias >= 3 ? "Dar seguimiento" : "Reenviar la propuesta";
      mensaje =
        dias >= 3
          ? `Hola ${nombre}, ¿pudiste revisar la propuesta de ${c.paneles} paneles? Si quieres la vemos a 36 o 48 meses, o con menos paneles. Quedo al pendiente.${firma()}`
          : `Hola ${nombre}, te comparto tu propuesta: ${c.paneles} paneles por ${pesos(c.precio)} instalados, con IVA y trámite ante CFE. Ahorras unos ${pesosRedondos(ahorro)} al año${recuperacion !== null ? ` y se pagan solos en ${aniosYMeses(recuperacion)}` : ""}.${firma()}`;
      accion = (
        <button
          type="button"
          onClick={() => moverEtapa(c.id, "firmado")}
          className={`${boton} bg-tinta text-sol`}
        >
          Firmó el contrato
        </button>
      );
      break;
    }
    case "firmado":
      titulo = f.instalacion
        ? `Instalación ${fechaRelativa(f.instalacion, hoy)}`
        : "Programar la instalación";
      texto = "Uno o dos días de trabajo. Confirma con el cliente que haya alguien en casa.";
      etiquetaMensaje = "Avisar la fecha";
      mensaje = `Hola ${nombre}, tu instalación quedó para el ${fechaLarga(diaInstalacion)}. Llegamos a las 8 de la mañana; son uno o dos días de trabajo.${firma()}`;
      accion = (
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor={`${id}-dia`} className="block text-[15px] font-semibold">
              Día de instalación
            </label>
            <input
              id={`${id}-dia`}
              type="date"
              value={diaInstalacion}
              min={hoy}
              onChange={(e) => setDiaInstalacion(e.target.value)}
              className="mt-1 min-h-11 rounded-md border-2 border-tinta bg-white px-3"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              programarInstalacion(c.id, diaInstalacion);
              moverEtapa(c.id, "instalacion");
            }}
            className={`${boton} bg-tinta text-sol`}
          >
            Programar
          </button>
        </div>
      );
      break;
    case "instalacion":
      titulo = f.instalacion ? `Instalación ${fechaRelativa(f.instalacion, hoy)}` : "Instalación";
      texto = "Al terminar, ingresa la solicitud de interconexión en CFE el mismo día.";
      etiquetaMensaje = "Avisar que vamos en camino";
      mensaje = `Hola ${nombre}, vamos en camino para la instalación. Llegamos en unos 30 minutos.${firma()}`;
      accion = (
        <button
          type="button"
          onClick={() => moverEtapa(c.id, "cfe")}
          className={`${boton} bg-tinta text-sol`}
        >
          Instalada, solicitud ingresada en CFE
        </button>
      );
      break;
    case "cfe":
      titulo = "Trámite con CFE";
      texto = "Marca cada paso cuando pase. Con el medidor cambiado, el cliente ya está generando.";
      etiquetaMensaje = "Contar cómo va";
      mensaje = `Hola ${nombre}, te cuento cómo va el trámite con CFE: ${
        PASOS_CFE.filter((p) => f[p.hito])
          .map((p) => enMinuscula(p.nombre))
          .join(", ") || "ya ingresamos la solicitud"
      }. Te aviso en cuanto cambien el medidor.${firma()}`;
      break;
    case "generando": {
      const limpieza = proximaLimpieza(c);
      const faltan = limpieza ? diasEntre(hoy, limpieza) : null;
      if (limpieza && faltan !== null && faltan <= 14) {
        const costo = costoLimpieza(c.paneles);
        const bonificada = bono >= costo;
        titulo =
          faltan < 0 ? `Limpieza atrasada ${-faltan} días` : `Limpieza ${fechaRelativa(limpieza, hoy)}`;
        texto =
          "Cada seis meses. Con el polvo de Hermosillo los paneles sucios generan menos, y de paso se revisa el inversor." +
          (bonificada ? " Esta va sin costo: tiene bono por recomendar." : "");
        etiquetaMensaje = "Ofrecer la limpieza";
        mensaje = `Hola ${nombre}, ya van seis meses desde la última limpieza de tus paneles. Te ofrecemos el lavado y la revisión del inversor ${
          bonificada ? "sin costo, por tu recomendación" : `por ${pesos(costo)}`
        }. ¿Qué día te queda bien?${firma()}`;
        accion = (
          <button type="button" onClick={() => marcarLimpieza(c.id)} className={`${boton} bg-tinta text-sol`}>
            Limpieza hecha
          </button>
        );
      } else {
        titulo = f.medidor ? `Generando desde ${fechaRelativa(f.medidor, hoy)}` : "Generando";
        texto = c.primerRecibo
          ? `Ya le llegó su primer recibo con paneles. Siguiente limpieza ${limpieza ? `el ${fechaLarga(limpieza)}` : "en seis meses"}.`
          : "Pide una recomendación cuando le llegue el primer recibo con paneles.";
        etiquetaMensaje = "Pedir una recomendación";
        mensaje = `Hola ${nombre}, ¿cómo te llegó el recibo con los paneles? Si conoces a alguien que pague mucho de luz, pásale este enlace: ${enlaceRecomendacion(c.id)} Le hacemos su visita sin costo y, si instala, te bonificamos ${pesos(BONO_RECOMENDACION)} en tu mantenimiento.${firma()}`;
      }
      break;
    }
    case "perdido":
      titulo = "No siguió";
      texto = c.motivo ?? "Sin motivo anotado.";
      etiquetaMensaje = "Volver a escribirle";
      mensaje = `Hola ${nombre}, ya viene el calor. Si quieres retomamos tu propuesta de paneles; ahora tenemos plazos de hasta 60 meses.${firma()}`;
      break;
  }

  return (
    <section aria-labelledby={`${id}-sp`} className="mt-6 rounded-md bg-white p-5">
      <h3 id={`${id}-sp`} className="text-[15px] text-tinta-suave">
        Siguiente paso
      </h3>
      <p className="mt-1 font-letrero text-2xl leading-tight font-bold first-letter:uppercase">{titulo}</p>
      {texto && <p className="mt-1 text-[15px] leading-relaxed">{texto}</p>}
      <div className="mt-4 flex flex-wrap gap-3">
        {accion}
        <a
          href={whatsappA(c.telefono, mensaje)}
          target="_blank"
          rel="noopener"
          className={`${boton} hover:bg-sol-claro`}
        >
          {etiquetaMensaje} por WhatsApp
        </a>
      </div>
    </section>
  );
}

/** Lo que cuesta lavar los paneles y revisar el inversor. */
const costoLimpieza = (paneles: number) => Math.max(900, paneles * 60);

/** El enlace del sitio que el cliente le pasa a quien recomienda. */
const enlaceRecomendacion = (id: string) =>
  typeof window === "undefined" ? `/?r=${id}` : `${window.location.origin}/?r=${id}`;

function QuienRecomendo({ id }: { id: string }) {
  const datos = usePanel();
  const r = datos?.clientes.find((x) => x.id === id);
  if (!r) return null;
  return (
    <>
      {". Lo recomendó "}
      <a href={`#${r.id}`} className="font-semibold text-tinta underline underline-offset-4">
        {r.nombre}
      </a>
    </>
  );
}

/** A quién ha recomendado y cuánto bono lleva: lo que se le cumple a quien recomienda. */
function Recomendaciones({ c, nombre }: { c: Cliente; nombre: string }) {
  const datos = usePanel();
  if (!datos) return null;
  const lista = recomendados(datos, c.id);
  if (!lista.length) return null;
  const firmaron = lista.filter((r) => r.firmo);
  const bono = firmaron.length * BONO_RECOMENDACION;
  const mensaje = firmaron.length
    ? `Hola ${nombre}, gracias por recomendarnos: ${firmaron.map((r) => primerNombre(r.c.nombre)).join(" y ")} ya ${firmaron.length === 1 ? "firmó" : "firmaron"}. Tienes ${pesos(bono)} para tu siguiente mantenimiento.${firma()}`
    : `Hola ${nombre}, gracias por recomendarnos con ${lista.map((r) => primerNombre(r.c.nombre)).join(" y ")}. Te avisamos en cuanto firmen; si instalan, te bonificamos ${pesos(BONO_RECOMENDACION)} por cada uno.${firma()}`;
  return (
    <section className="mt-4 rounded-md bg-white p-5">
      <h3 className="font-semibold">
        Recomendó a {lista.length} {lista.length === 1 ? "persona" : "personas"}
      </h3>
      <ul className="mt-2 text-[15px]">
        {lista.map((r) => (
          <li
            key={r.c.id}
            className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-caliche-oscuro py-2"
          >
            <a href={`#${r.c.id}`} className="font-semibold underline underline-offset-4">
              {r.c.nombre}
            </a>
            <EtiquetaEtapa etapa={r.c.etapa} />
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[15px] text-tinta-suave">
        {bono
          ? `Lleva ${pesos(bono)} de bono para su mantenimiento.`
          : `Gana ${pesos(BONO_RECOMENDACION)} de bono cuando alguno firme.`}
      </p>
      <a
        href={whatsappA(c.telefono, mensaje)}
        target="_blank"
        rel="noopener"
        className={`${boton} mt-3 hover:bg-sol-claro`}
      >
        {bono ? "Avisarle de su bono" : "Darle las gracias"} por WhatsApp
      </a>
    </section>
  );
}

/** El primer recibo con paneles, contra lo que se le prometió en la propuesta. */
function PrimerRecibo({ c, hoy }: { c: Cliente; hoy: string }) {
  const id = useId();
  const [monto, setMonto] = useState("");
  const [error, setError] = useState(false);
  const sim = simular(c.pago, c.tarifa, c.paneles);

  if (c.primerRecibo) {
    const b = bimestreDelRecibo(c.primerRecibo.dia);
    const estimado = sim.bimestres[b].despues;
    const sinPaneles = sim.bimestres[b].antes;
    return (
      <section className="mt-4 rounded-md bg-white p-5">
        <h3 className="font-semibold">Primer recibo con paneles ({BIMESTRES[b]})</h3>
        <dl className="mt-2 grid grid-cols-3 gap-3 text-[15px]">
          <div>
            <dt className="text-tinta-suave">Llegó de</dt>
            <dd className="cifras font-letrero text-2xl font-bold text-verde">
              {pesos(c.primerRecibo.monto)}
            </dd>
          </div>
          <div>
            <dt className="text-tinta-suave">Estimábamos</dt>
            <dd className="cifras font-letrero text-2xl font-bold">{pesosRedondos(estimado)}</dd>
          </div>
          <div>
            <dt className="text-tinta-suave">Sin paneles</dt>
            <dd className="cifras font-letrero text-2xl font-bold">{pesosRedondos(sinPaneles)}</dd>
          </div>
        </dl>
        <p className="mt-2 text-[14px] text-tinta-suave">
          Le llegó {fechaRelativa(c.primerRecibo.dia, hoy)}. Lo ve también en su página de seguimiento.
        </p>
      </section>
    );
  }

  return (
    <form
      noValidate
      className="mt-4 rounded-md bg-white p-5"
      onSubmit={(e) => {
        e.preventDefault();
        const n = Number(monto.replace(/\D/g, ""));
        if (!n || n > 200000) return setError(true);
        registrarRecibo(c.id, hoy, n);
      }}
    >
      <h3 className="font-semibold">¿Ya le llegó su primer recibo con paneles?</h3>
      <p className="mt-1 text-[15px] text-tinta-suave">
        Anótalo: se compara con lo que se estimó y lo ve en su página de seguimiento.
      </p>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor={`${id}-monto`} className="block text-[15px] font-semibold">
            Total del recibo
          </label>
          <input
            id={`${id}-monto`}
            inputMode="numeric"
            value={monto}
            onChange={(e) => {
              setMonto(e.target.value);
              setError(false);
            }}
            aria-invalid={error}
            aria-describedby={error ? `${id}-e` : undefined}
            placeholder="$"
            className="cifras mt-1 min-h-11 w-36 rounded-md border-2 border-tinta bg-white px-3 aria-[invalid=true]:border-rojo"
          />
        </div>
        <button type="submit" className={`${boton} bg-tinta text-sol`}>
          Guardar recibo
        </button>
      </div>
      {error && (
        <p id={`${id}-e`} className="mt-2 text-[15px] text-rojo">
          Escribe el total del recibo en pesos.
        </p>
      )}
    </form>
  );
}

/**
 * El enlace donde el cliente ve en qué va, para que deje de preguntar por
 * WhatsApp cuándo viene CFE.
 */
function EnlaceSeguimiento({ c, nombre }: { c: Cliente; nombre: string }) {
  const ruta = `/seguimiento/${c.id}`;
  const mandar = () => {
    const mensaje = `Hola ${nombre}, aquí puedes ver en qué va tu instalación, paso a paso. Se actualiza sola cada vez que avanzamos: ${window.location.origin}${ruta}${firma()}`;
    window.open(whatsappA(c.telefono, mensaje), "_blank", "noopener");
  };
  return (
    <section className="mt-4 rounded-md border-2 border-dashed border-tinta/40 p-5">
      <h3 className="font-semibold">Seguimiento para {nombre}</h3>
      <p className="mt-1 text-[15px] leading-relaxed text-tinta-suave">
        Una página con sus pasos, qué sigue y cuánto tarda CFE. Cambia sola cuando avanzas aquí.
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        <button type="button" onClick={mandar} className={`${boton} hover:bg-sol-claro`}>
          Mandarle el enlace
        </button>
        <a
          href={ruta}
          target="_blank"
          rel="noopener"
          className={`${boton} border-transparent underline underline-offset-4`}
        >
          Verla como {nombre}
        </a>
      </div>
    </section>
  );
}

function TramiteCfe({ c, hoy }: { c: Cliente; hoy: string }) {
  const id = useId();
  return (
    <section aria-labelledby={`${id}-t`} className="mt-8">
      <h3 id={`${id}-t`} className="font-letrero text-2xl font-bold">
        Trámite con CFE
      </h3>
      <ol className="mt-3 border-l-2 border-tinta">
        {PASOS_CFE.map((p, i) => {
          const dia = c.fechas[p.hito];
          const anterior = i === 0 ? c.fechas.instalacion : c.fechas[PASOS_CFE[i - 1].hito];
          const habilitado = Boolean(dia || anterior);
          return (
            <li key={p.hito} className="relative pb-5 pl-6 last:pb-0">
              <span
                aria-hidden
                className={`absolute top-1 -left-[9px] size-4 rounded-full border-2 border-tinta ${dia ? "bg-tinta" : "bg-caliche"}`}
              />
              <p className="font-semibold">{p.nombre}</p>
              <p className="text-[15px] text-tinta-suave">{p.detalle}</p>
              {dia ? (
                <p className="mt-1 flex flex-wrap items-center gap-x-3 text-[15px]">
                  <span>
                    {fechaLarga(dia)}
                    {anterior && diasDespues(diasEntre(anterior, dia))}
                  </span>
                  <button
                    type="button"
                    onClick={() => marcarHito(c.id, p.hito, null)}
                    className="min-h-11 font-semibold underline underline-offset-4"
                  >
                    Deshacer
                  </button>
                </p>
              ) : (
                habilitado && (
                  <button
                    type="button"
                    onClick={() => marcarHito(c.id, p.hito, hoy)}
                    className={`${boton} mt-2 bg-white hover:bg-sol-claro`}
                  >
                    Pasó hoy
                  </button>
                )
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function CambiarEtapa({ c }: { c: Cliente }) {
  const id = useId();
  const [motivo, setMotivo] = useState("");
  const [pidiendoMotivo, setPidiendoMotivo] = useState(false);

  const elegir = (e: Etapa) => {
    if (e === "perdido") setPidiendoMotivo(true);
    else {
      setPidiendoMotivo(false);
      moverEtapa(c.id, e);
    }
  };

  return (
    <section aria-labelledby={`${id}-t`} className="mt-8">
      <h3 id={`${id}-t`} className="font-letrero text-2xl font-bold">
        Mover a otra etapa
      </h3>
      <div className="mt-3 flex flex-wrap gap-2">
        {ETAPAS.map((e) => (
          <button
            key={e.valor}
            type="button"
            aria-pressed={c.etapa === e.valor}
            onClick={() => elegir(e.valor)}
            className={`min-h-11 rounded-full border-2 border-tinta px-4 text-[15px] font-semibold ${
              c.etapa === e.valor ? "bg-tinta text-sol" : "hover:bg-white"
            }`}
          >
            {e.corto}
          </button>
        ))}
      </div>
      {pidiendoMotivo && (
        <form
          onSubmit={(ev) => {
            ev.preventDefault();
            moverEtapa(c.id, "perdido", motivo.trim());
            setPidiendoMotivo(false);
          }}
          className="mt-4 flex flex-wrap items-end gap-3"
        >
          <div className="min-w-0 flex-1">
            <label htmlFor={`${id}-motivo`} className="block text-[15px] font-semibold">
              ¿Por qué no siguió?
            </label>
            <input
              id={`${id}-motivo`}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Le pareció caro, se cambia de casa…"
              className="mt-1 min-h-11 w-full rounded-md border-2 border-tinta bg-white px-3"
            />
          </div>
          <button type="submit" className={`${boton} bg-tinta text-sol`}>
            Guardar
          </button>
        </form>
      )}
    </section>
  );
}

function Notas({ c, hoy }: { c: Cliente; hoy: string }) {
  const id = useId();
  const [texto, setTexto] = useState("");
  return (
    <section aria-labelledby={`${id}-t`} className="mt-8">
      <h3 id={`${id}-t`} className="font-letrero text-2xl font-bold">
        Notas
      </h3>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!texto.trim()) return;
          agregarNota(c.id, texto.trim());
          setTexto("");
        }}
        className="mt-3"
      >
        <label htmlFor={`${id}-nota`} className="sr-only">
          Nueva nota
        </label>
        <textarea
          id={`${id}-nota`}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          rows={2}
          placeholder="Lo que platicaron, lo que falta…"
          className="block w-full rounded-md border-2 border-tinta bg-white px-3 py-2"
        />
        <button type="submit" className={`${boton} mt-2 hover:bg-white`}>
          Agregar nota
        </button>
      </form>
      <ul className="mt-4 space-y-3">
        {c.notas.map((n) => (
          <li key={n.id} className="border-l-2 border-caliche-oscuro pl-3 text-[15px]">
            <span className="block text-tinta-suave first-letter:uppercase">{fechaRelativa(n.dia, hoy)}</span>
            <span className={n.sistema ? "text-tinta-suave" : ""}>{n.texto}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** ", 5 días después del paso anterior", o nada si fue el mismo día. */
function diasDespues(n: number) {
  if (n <= 0) return null;
  return `, ${n} ${n === 1 ? "día" : "días"} después del paso anterior`;
}
