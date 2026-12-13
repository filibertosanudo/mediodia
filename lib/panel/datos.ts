import { diasEntre, sumarDias } from "@/lib/fechas";
import type { Turno } from "@/lib/solicitudes";
import { precioSistema, simular, type Tarifa } from "@/lib/tarifa";

/**
 * Los clientes del instalador, de la visita técnica a que los paneles generan.
 * La parte que más se atora en la vida real es el trámite con CFE: por eso
 * cada paso lleva su fecha y el panel avisa cuando uno lleva demasiado.
 */

export type Etapa = "visita" | "propuesta" | "firmado" | "instalacion" | "cfe" | "generando" | "perdido";

export const ETAPAS: { valor: Etapa; nombre: string; corto: string }[] = [
  { valor: "visita", nombre: "Visita técnica", corto: "Visita" },
  { valor: "propuesta", nombre: "Propuesta enviada", corto: "Propuesta" },
  { valor: "firmado", nombre: "Firmó", corto: "Firmó" },
  { valor: "instalacion", nombre: "Instalación", corto: "Instalación" },
  { valor: "cfe", nombre: "Trámite con CFE", corto: "CFE" },
  { valor: "generando", nombre: "Generando", corto: "Generando" },
  { valor: "perdido", nombre: "No siguió", corto: "No siguió" },
];
export const nombreEtapa = (e: Etapa) => ETAPAS.find((x) => x.valor === e)!.nombre;

/** Las etapas que se trabajan día a día, en el orden del tablero. */
export const ETAPAS_ABIERTAS: Etapa[] = ["visita", "propuesta", "firmado", "instalacion", "cfe"];

export type Origen = "calculadora" | "whatsapp" | "referido" | "facebook";
export const NOMBRE_ORIGEN: Record<Origen, string> = {
  calculadora: "Calculadora del sitio",
  whatsapp: "WhatsApp directo",
  referido: "Recomendación de un cliente",
  facebook: "Anuncio en Facebook",
};

/** Lo que va pasando con cada cliente, con su fecha. */
export type Hito =
  | "solicitud"
  | "visita"
  | "propuesta"
  | "firma"
  | "instalacion"
  | "ingresoCfe"
  | "inspeccion"
  | "medidor";

/** Los pasos del trámite de interconexión con CFE, en orden. */
export const PASOS_CFE: { hito: Hito; nombre: string; detalle: string }[] = [
  {
    hito: "ingresoCfe",
    nombre: "Solicitud ingresada",
    detalle: "Se entrega el contrato de interconexión en CFE.",
  },
  { hito: "inspeccion", nombre: "Inspección de CFE", detalle: "CFE revisa la instalación en la casa." },
  {
    hito: "medidor",
    nombre: "Medidor bidireccional",
    detalle: "CFE cambia el medidor; desde ese día cuenta lo que sale.",
  },
];
/** Días que suele tardar CFE entre un paso y el siguiente; arriba de esto, hay que llamar. */
export const DIAS_CFE_NORMAL = 15;

export type Nota = { id: string; dia: string; texto: string; sistema?: boolean };

export type Cliente = {
  id: string;
  nombre: string;
  telefono: string;
  colonia: string;
  origen: Origen;
  etapa: Etapa;
  pago: number;
  tarifa: Tarifa;
  paneles: number;
  precio: number;
  fechas: Partial<Record<Hito, string>>;
  turnoVisita?: Turno;
  /** Por qué no siguió, si no siguió. */
  motivo?: string;
  notas: Nota[];
  /** Lo pidió quien prueba la demo desde el sitio: sus fechas no se recorren. */
  propio?: boolean;
  /** El cliente que lo recomendó, si llegó por una recomendación. */
  referidoPor?: string;
  /** El primer recibo de CFE con paneles: el día que llegó y lo que cobró. */
  primerRecibo?: { dia: string; monto: number };
  /** La última vez que se limpiaron los paneles. */
  ultimaLimpieza?: string;
};

export type DatosPanel = {
  version: 1;
  /** El día en que se sembraron o se recorrieron los datos de muestra. */
  dia: string;
  clientes: Cliente[];
};

type Semilla = Omit<Cliente, "precio" | "fechas" | "notas" | "primerRecibo" | "ultimaLimpieza"> & {
  /** Días respecto a hoy. */
  fechas: Partial<Record<Hito, number>>;
  notas?: [number, string][];
  /** [días respecto a hoy, qué tanto del estimado cobró CFE: 1.1 es 10 % más] */
  primerRecibo?: [number, number];
  ultimaLimpieza?: number;
};

// Los teléfonos de muestra empiezan con 662 000: no existen.
const SEMILLAS: Semilla[] = [
  {
    id: "c01",
    nombre: "Ramón Valenzuela",
    telefono: "6620000101",
    colonia: "Pitic",
    origen: "calculadora",
    etapa: "visita",
    pago: 14000,
    tarifa: "1F",
    paneles: 23,
    fechas: { solicitud: -1, visita: 1 },
    turnoVisita: "mañana",
    notas: [[-1, "Pidió que llegaran antes de las 10; trabaja en la tarde."]],
  },
  {
    id: "c02",
    nombre: "Diana Encinas",
    telefono: "6620000102",
    colonia: "Villa Satélite",
    origen: "whatsapp",
    etapa: "visita",
    pago: 6200,
    tarifa: "1F",
    paneles: 12,
    fechas: { solicitud: -2, visita: 2 },
    turnoVisita: "tarde",
  },
  {
    id: "c03",
    nombre: "Héctor Moreno",
    telefono: "6620000103",
    colonia: "Santa Fe",
    origen: "calculadora",
    etapa: "visita",
    pago: 3900,
    tarifa: "1F",
    paneles: 8,
    fechas: { solicitud: 0, visita: 3 },
    turnoVisita: "mañana",
  },
  {
    id: "c04",
    nombre: "Patricia Ochoa",
    telefono: "6620000104",
    colonia: "Los Lagos",
    origen: "referido",
    etapa: "propuesta",
    pago: 9800,
    tarifa: "1F",
    paneles: 17,
    fechas: { solicitud: -9, visita: -6, propuesta: -5 },
    turnoVisita: "tarde",
    notas: [[-6, "Losa en buen estado. Quiere comparar con otra cotización."]],
  },
  {
    id: "c05",
    nombre: "Jesús Leyva",
    telefono: "6620000105",
    colonia: "Real del Arco",
    origen: "referido",
    referidoPor: "c11",
    etapa: "propuesta",
    pago: 5400,
    tarifa: "1F",
    paneles: 11,
    fechas: { solicitud: -6, visita: -2, propuesta: -1 },
    turnoVisita: "mañana",
  },
  {
    id: "c06",
    nombre: "Mónica Durazo",
    telefono: "6620000106",
    colonia: "La Encantada",
    origen: "calculadora",
    etapa: "propuesta",
    pago: 41000,
    tarifa: "DAC",
    paneles: 24,
    fechas: { solicitud: -8, visita: -4, propuesta: -3 },
    turnoVisita: "mañana",
    notas: [[-4, "Está en DAC por la alberca. Le interesa a 48 meses."]],
  },
  {
    id: "c07",
    nombre: "Alberto Romo",
    telefono: "6620000107",
    colonia: "Country Club",
    origen: "referido",
    etapa: "firmado",
    pago: 12500,
    tarifa: "1F",
    paneles: 21,
    fechas: { solicitud: -20, visita: -16, propuesta: -14, firma: -2 },
    turnoVisita: "tarde",
  },
  {
    id: "c08",
    nombre: "Gabriela Soto",
    telefono: "6620000108",
    colonia: "Modelo",
    origen: "calculadora",
    etapa: "instalacion",
    pago: 4700,
    tarifa: "1F",
    paneles: 10,
    fechas: { solicitud: -24, visita: -21, propuesta: -19, firma: -12, instalacion: 1 },
    turnoVisita: "mañana",
    notas: [[-12, "Hay que mover el tinaco 1 m al norte; ya está de acuerdo."]],
  },
  {
    id: "c09",
    nombre: "Francisco Ibarra",
    telefono: "6620000109",
    colonia: "Valle Grande",
    origen: "whatsapp",
    etapa: "cfe",
    pago: 7300,
    tarifa: "1F",
    paneles: 14,
    fechas: { solicitud: -40, visita: -37, propuesta: -35, firma: -28, instalacion: -12, ingresoCfe: -11 },
    turnoVisita: "tarde",
  },
  {
    id: "c10",
    nombre: "Lucía Montaño",
    telefono: "6620000110",
    colonia: "El Llano",
    origen: "calculadora",
    etapa: "cfe",
    pago: 11200,
    tarifa: "1F",
    paneles: 19,
    fechas: {
      solicitud: -60,
      visita: -57,
      propuesta: -55,
      firma: -45,
      instalacion: -25,
      ingresoCfe: -24,
      inspeccion: -19,
    },
    turnoVisita: "mañana",
    notas: [[-19, "CFE ya inspeccionó; falta que cambien el medidor."]],
  },
  {
    id: "c11",
    nombre: "Ernesto Quijada",
    telefono: "6620000111",
    colonia: "Puerta Real",
    origen: "referido",
    referidoPor: "c12",
    etapa: "generando",
    pago: 8900,
    tarifa: "1F",
    paneles: 16,
    fechas: {
      solicitud: -95,
      visita: -92,
      propuesta: -90,
      firma: -82,
      instalacion: -70,
      ingresoCfe: -69,
      inspeccion: -55,
      medidor: -40,
    },
    turnoVisita: "mañana",
  },
  {
    id: "c12",
    nombre: "Iván Félix",
    telefono: "6620000112",
    colonia: "Pitic",
    origen: "calculadora",
    etapa: "generando",
    pago: 18500,
    tarifa: "1F",
    paneles: 28,
    fechas: {
      solicitud: -150,
      visita: -147,
      propuesta: -145,
      firma: -138,
      instalacion: -125,
      ingresoCfe: -124,
      inspeccion: -110,
      medidor: -98,
    },
    turnoVisita: "tarde",
    primerRecibo: [-40, 1.2],
    notas: [[-40, "Le llegó el primer recibo con paneles. Muy contento; dijo que nos recomendaría."]],
  },
  {
    id: "c14",
    nombre: "Martha Duarte",
    telefono: "6620000114",
    colonia: "Los Lagos",
    origen: "calculadora",
    etapa: "generando",
    pago: 6400,
    tarifa: "1F",
    paneles: 12,
    fechas: {
      solicitud: -250,
      visita: -247,
      propuesta: -245,
      firma: -236,
      instalacion: -222,
      ingresoCfe: -221,
      inspeccion: -205,
      medidor: -180,
    },
    turnoVisita: "mañana",
    primerRecibo: [-120, 0.9],
  },
  {
    id: "c13",
    nombre: "Rosa Bojórquez",
    telefono: "6620000113",
    colonia: "Centro",
    origen: "facebook",
    etapa: "perdido",
    pago: 3100,
    tarifa: "1F",
    paneles: 6,
    fechas: { solicitud: -30, visita: -27, propuesta: -25 },
    turnoVisita: "tarde",
    motivo: "Le pareció caro. Volver a escribirle en mayo, antes del calor.",
  },
];

/** Un recibo de muestra cerca de lo estimado, para que la comparación sea creíble. */
function reciboDeMuestra(s: Pick<Cliente, "pago" | "tarifa" | "paneles">, dia: string, factor: number) {
  const estimado = simular(s.pago, s.tarifa, s.paneles).bimestres[bimestreDelRecibo(dia)].despues;
  return { dia, monto: Math.round(estimado * factor) };
}

export function sembrar(hoy: string): DatosPanel {
  return {
    version: 1,
    dia: hoy,
    clientes: SEMILLAS.map(({ primerRecibo, ultimaLimpieza, ...s }) => ({
      ...s,
      ...(primerRecibo && {
        primerRecibo: reciboDeMuestra(s, sumarDias(hoy, primerRecibo[0]), primerRecibo[1]),
      }),
      ...(ultimaLimpieza !== undefined && { ultimaLimpieza: sumarDias(hoy, ultimaLimpieza) }),
      precio: precioSistema(s.paneles),
      fechas: Object.fromEntries(Object.entries(s.fechas).map(([h, d]) => [h, sumarDias(hoy, d)])),
      notas: (s.notas ?? []).map(([d, texto], i) => ({ id: `${s.id}n${i}`, dia: sumarDias(hoy, d), texto })),
    })),
  };
}

/**
 * Si la demo se abre otro día, las fechas de muestra se recorren para que
 * "mañana" siga siendo mañana. Lo que pidió quien prueba no se mueve.
 */
export function recorrer(datos: DatosPanel, hoy: string): DatosPanel {
  const n = diasEntre(datos.dia, hoy);
  if (n === 0) return datos;
  const mover = (d: string) => sumarDias(d, n);
  return {
    ...datos,
    dia: hoy,
    clientes: datos.clientes.map((c) =>
      c.propio
        ? c
        : {
            ...c,
            fechas: Object.fromEntries(Object.entries(c.fechas).map(([h, d]) => [h, mover(d!)])),
            notas: c.notas.map((x) => ({ ...x, dia: mover(x.dia) })),
            ...(c.primerRecibo && { primerRecibo: { ...c.primerRecibo, dia: mover(c.primerRecibo.dia) } }),
            ...(c.ultimaLimpieza && { ultimaLimpieza: mover(c.ultimaLimpieza) }),
          },
    ),
  };
}

/** El paso de CFE en que está y cuántos días lleva esperando el siguiente. */
export function esperaCfe(c: Cliente, hoy: string): { paso: number; desde: string; dias: number } | null {
  if (c.etapa !== "cfe") return null;
  let paso = 0;
  let desde = c.fechas.instalacion ?? hoy;
  PASOS_CFE.forEach((p, i) => {
    const f = c.fechas[p.hito];
    if (f) {
      paso = i + 1;
      desde = f;
    }
  });
  return { paso, desde, dias: diasEntre(desde, hoy) };
}

export const HORARIO_VISITA: Record<Turno, string> = { mañana: "de 8 a 12", tarde: "de 12 a 6" };

/** "Inspección de CFE" → "inspección de CFE": solo cambia la primera letra. */
export const enMinuscula = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Lo siguiente que hay que hacer con un cliente, para ordenar el día. */
export function pendiente(c: Cliente, hoy: string): { texto: string; dia: string; urgente: boolean } | null {
  const f = c.fechas;
  switch (c.etapa) {
    case "visita":
      return f.visita
        ? { texto: `Visita ${HORARIO_VISITA[c.turnoVisita ?? "mañana"]}`, dia: f.visita, urgente: false }
        : null;
    case "propuesta": {
      const dias = f.propuesta ? diasEntre(f.propuesta, hoy) : 0;
      return {
        texto: dias >= 3 ? `Sin respuesta desde hace ${dias} días` : "Esperando respuesta",
        dia: f.propuesta ? sumarDias(f.propuesta, 3) : hoy,
        urgente: dias >= 3,
      };
    }
    case "firmado":
      return f.instalacion
        ? { texto: "Instalación programada", dia: f.instalacion, urgente: false }
        : { texto: "Falta programar la instalación", dia: hoy, urgente: true };
    case "instalacion":
      return { texto: "Instalación", dia: f.instalacion ?? hoy, urgente: false };
    case "cfe": {
      const e = esperaCfe(c, hoy)!;
      const siguiente = PASOS_CFE[e.paso];
      if (!siguiente) return null;
      return {
        texto:
          e.dias > DIAS_CFE_NORMAL
            ? `${siguiente.nombre}: ${e.dias} días esperando, llamar a CFE`
            : `${siguiente.nombre}: ${e.dias} ${e.dias === 1 ? "día" : "días"} esperando`,
        dia: sumarDias(e.desde, DIAS_CFE_NORMAL),
        urgente: e.dias > DIAS_CFE_NORMAL,
      };
    }
    case "generando": {
      const l = proximaLimpieza(c);
      if (!l) return null;
      const falta = diasEntre(hoy, l);
      return {
        texto: falta < 0 ? "Limpieza de paneles atrasada" : "Limpieza de paneles",
        dia: l,
        urgente: falta < 0,
      };
    }
    default:
      return null;
  }
}

/** Cada cuántos días conviene limpiar los paneles en Hermosillo, por el polvo. */
export const DIAS_LIMPIEZA = 180;

/** Cuándo toca la siguiente limpieza: seis meses después de la última, o del medidor. */
export function proximaLimpieza(c: Cliente): string | null {
  const desde = c.ultimaLimpieza ?? c.fechas.medidor;
  return desde ? sumarDias(desde, DIAS_LIMPIEZA) : null;
}

/** El bimestre que cobra un recibo que llega ese día: el que acaba de cerrar (0 es ene–feb). */
export function bimestreDelRecibo(dia: string): number {
  const mes = Number(dia.slice(5, 7)) - 1;
  return Math.floor(((mes - 1 + 12) % 12) / 2);
}

/** Los clientes que recomendó, con el bono ganado por cada uno que firmó. */
export function recomendados(datos: DatosPanel, id: string): { c: Cliente; firmo: boolean }[] {
  const firmaron: Etapa[] = ["firmado", "instalacion", "cfe", "generando"];
  return datos.clientes
    .filter((x) => x.referidoPor === id)
    .map((x) => ({ c: x, firmo: firmaron.includes(x.etapa) }));
}

/** Lo que se le bonifica a quien recomienda, por cada recomendado que firma. */
export const BONO_RECOMENDACION = 2000;
