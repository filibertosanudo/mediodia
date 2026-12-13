/**
 * El recibo de luz de una casa en Hermosillo: tarifa 1F de CFE, la tarifa
 * DAC y lo que cambia al poner paneles con medición neta.
 *
 * Las cuotas son aproximadas (CFE las ajusta cada mes) y el consumo de cada
 * mes sale de una curva típica de la ciudad. No sustituye la visita técnica,
 * que lee los recibos reales; sirve para que alguien vea en un minuto si le
 * conviene y cuánto, con números que se pueden revisar.
 */

export const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
export const BIMESTRES = ["ene–feb", "mar–abr", "may–jun", "jul–ago", "sep–oct", "nov–dic"];

/** En la 1F de Hermosillo, el verano va de mayo a octubre. */
export const esVerano = (mes: number) => mes >= 4 && mes <= 9;

/** Cuánto se gasta cada mes comparado con julio, en una casa con minisplits. */
const PERFIL = [0.34, 0.33, 0.4, 0.55, 0.8, 0.96, 1, 1, 0.92, 0.68, 0.4, 0.35];

type Escalon = { hasta: number; precio: number; nombre: string };

/** Cuotas por mes, en pesos por kWh antes de IVA. */
export const VERANO: Escalon[] = [
  { hasta: 300, precio: 0.75, nombre: "Básico" },
  { hasta: 1200, precio: 0.92, nombre: "Intermedio bajo" },
  { hasta: 2500, precio: 2.95, nombre: "Intermedio alto" },
  { hasta: Infinity, precio: 3.45, nombre: "Excedente" },
];
export const INVIERNO: Escalon[] = [
  { hasta: 75, precio: 0.92, nombre: "Básico" },
  { hasta: 200, precio: 1.12, nombre: "Intermedio" },
  { hasta: Infinity, precio: 3.27, nombre: "Excedente" },
];
export const IVA = 0.16;
/** CFE cobra al menos 25 kWh al mes, aunque los paneles generen de más. */
export const MINIMO_KWH = 25;

/** Tarifa DAC, región noroeste: cargo fijo al mes y precio por kWh, antes de IVA. */
export const DAC = { fijo: 130, precio: 5.9 };
/** Si el promedio de los últimos 12 meses pasa de esto, CFE cambia la casa de 1F a DAC. */
export const LIMITE_DAC = 2500;

/** Lo que genera un kWp en Hermosillo cada mes, ya con pérdidas por calor, polvo y cableado. */
export const GENERA_KWP = [120, 130, 166, 183, 192, 181, 159, 154, 151, 148, 123, 112];
export const GENERA_KWP_ANUAL = GENERA_KWP.reduce((a, b) => a + b, 0);

/** Panel monocristalino de 550 W, 2.28 × 1.13 m. */
export const PANEL = { watts: 550, largo: 2.28, ancho: 1.13 };

/** Precio instalado con IVA: inversor, estructura, cableado, mano de obra y trámite ante CFE. */
export function precioSistema(paneles: number): number {
  if (paneles <= 0) return 0;
  return Math.round(((9500 + paneles * 9800) * (1 + IVA)) / 100) * 100;
}

/** Lo que sube la luz al año, en promedio, y lo que pierde un panel de rendimiento. */
export const AUMENTO_LUZ = 0.04;
export const DEGRADACION = 0.005;
/** Toneladas de CO₂ por MWh de la red eléctrica nacional. */
export const FACTOR_CO2 = 0.438;

export type Tarifa = "1F" | "DAC";

/** Costo de un mes en 1F, antes de IVA. */
function mes1F(kwh: number, mes: number): number {
  const escalones = esVerano(mes) ? VERANO : INVIERNO;
  let resto = Math.max(MINIMO_KWH, kwh);
  let desde = 0;
  let total = 0;
  for (const e of escalones) {
    const aqui = Math.min(resto, e.hasta - desde);
    total += aqui * e.precio;
    resto -= aqui;
    desde = e.hasta;
    if (resto <= 0) break;
  }
  return total;
}

/** Costo de un mes, con IVA. */
export function costoMes(kwh: number, mes: number, tarifa: Tarifa): number {
  const antes = tarifa === "DAC" ? DAC.fijo + Math.max(MINIMO_KWH, kwh) * DAC.precio : mes1F(kwh, mes);
  return antes * (1 + IVA);
}

/**
 * Cuántos kWh al mes se gastaron en julio y agosto para pagar `pesos` en ese
 * recibo. Se busca por bisección porque los escalones no se invierten de
 * forma limpia.
 */
export function kwhDeJulio(pesos: number, tarifa: Tarifa): number {
  let bajo = 0;
  let alto = 20000;
  for (let i = 0; i < 60; i++) {
    const medio = (bajo + alto) / 2;
    const bimestre = costoMes(medio, 6, tarifa) + costoMes(medio, 7, tarifa);
    if (bimestre < pesos) bajo = medio;
    else alto = medio;
  }
  return (bajo + alto) / 2;
}

export type Mes = {
  consumo: number;
  generacion: number;
  /** Lo que se cobra después de usar lo acumulado de meses anteriores. */
  cobrado: number;
  antes: number;
  despues: number;
};

export type Simulacion = {
  tarifa: Tarifa;
  /** La tarifa con paneles: de DAC se regresa a 1F si el consumo neto baja del límite. */
  tarifaDespues: Tarifa;
  meses: Mes[];
  bimestres: { antes: number; despues: number }[];
  consumoAnual: number;
  generacionAnual: number;
  promedioMensual: number;
  /** Qué tan cerca está de que CFE la pase a DAC: 1 es el límite. */
  haciaDac: number;
  antesAnual: number;
  despuesAnual: number;
};

/**
 * Un año de recibos con y sin paneles. Con medición neta, lo que los paneles
 * generan de más en un mes se queda como saldo en kWh para los siguientes.
 * Se simulan dos años y se toma el segundo, para que el saldo de la
 * primavera ya llegue al invierno como en la vida real.
 *
 * Con paneles se recalcula la tarifa: si el promedio baja del límite, la casa
 * regresa de DAC a 1F (CFE lo hace después de 12 meses).
 */
export function simular(pagoJulio: number, tarifa: Tarifa, paneles: number): Simulacion {
  const julio = kwhDeJulio(pagoJulio, tarifa);
  const consumos = PERFIL.map((f) => julio * f);
  const consumoAnual = consumos.reduce((a, b) => a + b, 0);
  const kwp = (paneles * PANEL.watts) / 1000;
  const generaciones = GENERA_KWP.map((g) => g * kwp);
  const generacionAnual = generaciones.reduce((a, b) => a + b, 0);

  const netoPromedio = Math.max(0, consumoAnual - generacionAnual) / 12;
  const tarifaDespues: Tarifa = tarifa === "DAC" && netoPromedio > LIMITE_DAC ? "DAC" : "1F";

  let saldo = 0;
  let meses: Mes[] = [];
  for (let vuelta = 0; vuelta < 2; vuelta++) {
    meses = consumos.map((consumo, i) => {
      const generacion = generaciones[i];
      let neto = consumo - generacion;
      if (neto < 0) {
        saldo += -neto;
        neto = 0;
      } else {
        const usa = Math.min(saldo, neto);
        saldo -= usa;
        neto -= usa;
      }
      return {
        consumo,
        generacion,
        cobrado: neto,
        antes: costoMes(consumo, i, tarifa),
        despues: costoMes(neto, i, tarifaDespues),
      };
    });
  }

  const bimestres = BIMESTRES.map((_, b) => ({
    antes: meses[2 * b].antes + meses[2 * b + 1].antes,
    despues: meses[2 * b].despues + meses[2 * b + 1].despues,
  }));
  const antesAnual = meses.reduce((a, m) => a + m.antes, 0);
  const despuesAnual = meses.reduce((a, m) => a + m.despues, 0);

  return {
    tarifa,
    tarifaDespues,
    meses,
    bimestres,
    consumoAnual,
    generacionAnual,
    promedioMensual: consumoAnual / 12,
    haciaDac: consumoAnual / 12 / LIMITE_DAC,
    antesAnual,
    despuesAnual,
  };
}

/** Cuántos paneles para que el recibo baje al mínimo todo el año. */
export function panelesParaTodo(pagoJulio: number, tarifa: Tarifa): number {
  const julio = kwhDeJulio(pagoJulio, tarifa);
  const anual = PERFIL.reduce((a, f) => a + julio * f, 0);
  // Se resta el mínimo que CFE cobra de todos modos.
  const kwp = Math.max(0, anual - MINIMO_KWH * 12) / GENERA_KWP_ANUAL;
  return Math.max(1, Math.ceil((kwp * 1000) / PANEL.watts));
}

export type Retorno = {
  precio: number;
  ahorroPrimerAnio: number;
  /** Año (con decimales) en que lo ahorrado alcanza lo pagado; null si no pasa en 25 años. */
  recuperacion: number | null;
  /** Ahorro acumulado al final de cada año, del 1 al 25. */
  acumulado: number[];
  neto25: number;
  co2Anual: number;
};

export function retorno(sim: Simulacion, paneles: number): Retorno {
  const precio = precioSistema(paneles);
  const ahorroPrimerAnio = sim.antesAnual - sim.despuesAnual;
  const acumulado: number[] = [];
  let suma = 0;
  let recuperacion: number | null = null;
  for (let anio = 1; anio <= 25; anio++) {
    const ahorro =
      ahorroPrimerAnio * Math.pow(1 + AUMENTO_LUZ, anio - 1) * Math.pow(1 - DEGRADACION, anio - 1);
    const previo = suma;
    suma += ahorro;
    acumulado.push(suma);
    if (recuperacion === null && suma >= precio && ahorro > 0) {
      recuperacion = anio - 1 + (precio - previo) / ahorro;
    }
  }
  return {
    precio,
    ahorroPrimerAnio,
    recuperacion,
    acumulado,
    neto25: suma - precio,
    co2Anual: (sim.generacionAnual / 1000) * FACTOR_CO2,
  };
}

/** Mensualidad de un crédito a tasa fija. */
export function mensualidad(monto: number, meses: number, tasaAnual: number): number {
  const r = tasaAnual / 12;
  if (r === 0) return monto / meses;
  return (monto * r) / (1 - Math.pow(1 + r, -meses));
}

export const TASA_FINANCIAMIENTO = 0.149;
export const PLAZOS = [12, 24, 36, 48, 60] as const;
export type Plazo = (typeof PLAZOS)[number];

const pesosFmt = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
});
const numFmt = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 0 });

/** 8432 → "$8,432". */
export const pesos = (n: number) => pesosFmt.format(Math.round(n));
/** Redondeado a 10 pesos, para cifras que se presentan como estimación. */
export const pesosRedondos = (n: number) => pesosFmt.format(Math.round(n / 10) * 10);
export const numero = (n: number) => numFmt.format(Math.round(n));
