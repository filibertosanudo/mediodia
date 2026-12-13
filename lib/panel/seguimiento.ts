import { diasEntre, fechaLarga, sumarDias } from "@/lib/fechas";
import { DIAS_CFE_NORMAL, esperaCfe, HORARIO_VISITA, type Cliente, type Hito } from "@/lib/panel/datos";
import { GENERA_KWP, PANEL } from "@/lib/tarifa";

/**
 * Lo que ve el cliente en su enlace de seguimiento: los mismos pasos que lleva
 * el instalador en el panel, dichos para quien está del otro lado. La pregunta
 * que más se repite por WhatsApp es "¿y ya cuándo cambian el medidor?"; aquí
 * se contesta sola.
 */

export type EstadoPaso = "hecho" | "ahora" | "falta";

export type PasoCliente = {
  hito: Hito;
  nombre: string;
  detalle: string;
  estado: EstadoPaso;
  dia?: string;
};

const PASOS: { hito: Hito; nombre: string; detalle: string }[] = [
  { hito: "visita", nombre: "Visita técnica", detalle: "Revisamos tu losa, tu tablero y tus recibos." },
  {
    hito: "propuesta",
    nombre: "Tu propuesta",
    detalle: "Paneles, precio y en cuánto se pagan, por escrito.",
  },
  { hito: "firma", nombre: "Firmaste", detalle: "Apartamos los paneles y el inversor para tu casa." },
  { hito: "instalacion", nombre: "Instalación", detalle: "Uno o dos días de trabajo en tu techo." },
  {
    hito: "ingresoCfe",
    nombre: "Solicitud en CFE",
    detalle: "Metemos el contrato de interconexión a tu nombre. Tú no vas a CFE.",
  },
  { hito: "inspeccion", nombre: "Inspección de CFE", detalle: "CFE revisa la instalación; vamos contigo." },
  {
    hito: "medidor",
    nombre: "Medidor nuevo",
    detalle: "CFE pone el medidor bidireccional y lo que generas se descuenta de tu recibo.",
  },
];

/** Cuántos pasos lleva hechos, según la etapa en que el instalador lo tiene. */
function hechos(c: Cliente, hoy: string): number {
  switch (c.etapa) {
    case "visita":
      return 0;
    case "propuesta":
    case "perdido":
      return 1;
    case "firmado":
    case "instalacion":
      return 3;
    case "cfe":
      return 4 + (esperaCfe(c, hoy)?.paso ?? 1);
    case "generando":
      return PASOS.length;
  }
}

export function pasosDelCliente(c: Cliente, hoy: string): PasoCliente[] {
  const n = hechos(c, hoy);
  return PASOS.map((p, i) => ({
    ...p,
    estado: i < n ? "hecho" : i === n && c.etapa !== "perdido" ? "ahora" : "falta",
    dia: c.fechas[p.hito],
  }));
}

/** Qué sigue y cuándo, en una o dos frases para el cliente. */
export function queSigue(c: Cliente, hoy: string): string {
  const f = c.fechas;
  switch (c.etapa) {
    case "visita":
      return f.visita && f.visita >= hoy
        ? `Te visitamos el ${fechaLarga(f.visita)}, ${HORARIO_VISITA[c.turnoVisita ?? "mañana"]}. Ten a la mano tus recibos de CFE del último año.`
        : "Te escribimos para acordar el día de la visita técnica.";
    case "propuesta":
      return "Revísala con calma. Si la quieres ver a meses o con menos paneles, escríbenos y te la cambiamos.";
    case "firmado":
    case "instalacion":
      return f.instalacion && f.instalacion >= hoy
        ? `Instalamos el ${fechaLarga(f.instalacion)}. Llegamos a las 8 de la mañana; necesitamos a alguien en casa.`
        : "Te escribimos para acordar el día de la instalación.";
    case "cfe": {
      const e = esperaCfe(c, hoy)!;
      const lleva = `${e.dias} ${e.dias === 1 ? "día" : "días"}`;
      return e.dias > DIAS_CFE_NORMAL
        ? `CFE lleva ${lleva} con este paso, más de lo normal. Ya los estamos llamando; tú no tienes que hacer nada.`
        : `CFE suele tardar unas dos semanas entre un paso y el siguiente; este lleva ${lleva}. Si pasa de ${DIAS_CFE_NORMAL}, nosotros les llamamos.`;
    }
    case "generando":
      return c.primerRecibo
        ? "Todo en orden. Te escribimos antes de la siguiente limpieza."
        : "Tu primer recibo con paneles llega al cerrar el bimestre, ya con lo que generaste descontado.";
    case "perdido":
      return "Tu propuesta sigue guardada. Si quieres retomarla, escríbenos y la ponemos al día.";
  }
}

const diasDelMes = (anio: number, mes: number) => new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate();

/** Lo que generan sus paneles en un día de ese mes, en kWh. */
export function kwhDelDia(paneles: number, dia: string): number {
  const [a, m] = dia.split("-").map(Number);
  const kwp = (paneles * PANEL.watts) / 1000;
  return (GENERA_KWP[m - 1] * kwp) / diasDelMes(a, m - 1);
}

/**
 * Qué parte de lo del día ya se generó a esa hora: el sol sale cerca de las 6
 * y se mete cerca de las 19; la curva sube y baja como una campana.
 */
export function parteDelDia(horas: number): number {
  const sale = 6;
  const meteSe = 19;
  if (horas <= sale) return 0;
  if (horas >= meteSe) return 1;
  return (1 - Math.cos((Math.PI * (horas - sale)) / (meteSe - sale))) / 2;
}

/** kWh generados desde que cambió el medidor hasta ayer. */
export function kwhDesde(paneles: number, desde: string, hoy: string): number {
  let total = 0;
  const dias = Math.min(diasEntre(desde, hoy), 3 * 365);
  for (let i = 0; i < dias; i++) total += kwhDelDia(paneles, sumarDias(desde, i));
  return total;
}
