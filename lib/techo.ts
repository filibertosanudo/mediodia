import { DIA_DE_EPOCA, posicionSol, sombraUnitaria } from "@/lib/sol";
import { PANEL } from "@/lib/tarifa";

/**
 * Cómo quedan los paneles en una losa plana de Hermosillo, vista desde
 * arriba con el norte hacia arriba (x crece al oriente, y al sur).
 *
 * Los paneles van en filas de oriente a poniente, inclinados 20° hacia el
 * sur, que es lo que más genera en el año a esta latitud. Entre fila y fila
 * se deja el espacio para que una no le dé sombra a la de atrás en invierno,
 * y no se ponen paneles donde el tinaco les tapa el sol de diciembre.
 */

export type Orientacion = "norte" | "sur" | "oriente" | "poniente";
export type Esquina = "no" | "ne" | "so" | "se";

const INCLINACION = 20;
const rad = (g: number) => (g * Math.PI) / 180;

/** Lo que ocupa un panel visto desde arriba y la altura de sus bordes sobre la losa. */
export const HUELLA = {
  ancho: PANEL.ancho,
  fondo: PANEL.largo * Math.cos(rad(INCLINACION)),
  bajo: 0.15,
  alto: 0.15 + PANEL.largo * Math.sin(rad(INCLINACION)),
};
/** Pretil y paso para mantenimiento alrededor de la losa. */
const ORILLA = 0.6;
const ENTRE_PANELES = 0.03;
export const TINACO = { radio: 0.55, alto: 2.0 };

/** De qué hora a qué hora de diciembre se cuida que nada les haga sombra. */
const HORAS_CUIDADAS = [600, 660, 720, 780, 840, 900];

export type Rect = { x: number; y: number; w: number; h: number };
export type Punto = { x: number; y: number };

export type Techo = {
  /** Medidas de la losa: de oriente a poniente y de norte a sur. */
  ancho: number;
  largo: number;
  /** Dónde está la calle. */
  calle: Orientacion;
  tinaco: Punto;
  colocados: Rect[];
  /** Lugares donde cabría un panel más. */
  libres: Rect[];
  /** Lugares que se saltan por la sombra del tinaco. */
  sombreados: Rect[];
  capacidad: number;
  /** Separación entre filas, en metros. */
  pasillo: number;
};

/** La losa en el plano según hacia dónde mira la fachada. */
export function medidasDeLosa(frente: number, fondo: number, calle: Orientacion) {
  return calle === "norte" || calle === "sur"
    ? { ancho: frente, largo: fondo }
    : { ancho: fondo, largo: frente };
}

export function centroTinaco(esquina: Esquina, ancho: number, largo: number): Punto {
  const m = 0.4 + TINACO.radio;
  return {
    x: esquina.endsWith("o") ? m : ancho - m,
    y: esquina.startsWith("n") ? m : largo - m,
  };
}

function seTocan(r: Rect, c: Punto, radio: number): boolean {
  const x = Math.max(r.x, Math.min(c.x, r.x + r.w));
  const y = Math.max(r.y, Math.min(c.y, r.y + r.h));
  return (x - c.x) ** 2 + (y - c.y) ** 2 < radio ** 2;
}

/** Si el tinaco le hace sombra a ese lugar en alguna hora cuidada de diciembre. */
function loTapaElTinaco(r: Rect, tinaco: Punto): boolean {
  if (seTocan(r, tinaco, TINACO.radio + 0.35)) return true;
  for (const minutos of HORAS_CUIDADAS) {
    const s = sombraUnitaria(posicionSol(DIA_DE_EPOCA.diciembre, minutos));
    if (!s) continue;
    // La sombra del tinaco es su círculo arrastrado desde la base hasta la punta.
    for (let k = 0; k <= 8; k++) {
      const alto = (TINACO.alto * k) / 8;
      if (alto < HUELLA.bajo) continue;
      const c = { x: tinaco.x + s.x * (alto - HUELLA.bajo), y: tinaco.y + s.y * (alto - HUELLA.bajo) };
      if (seTocan(r, c, TINACO.radio)) return true;
    }
  }
  return false;
}

/** Espacio entre filas para que en diciembre a las 10 de la mañana no se tapen. */
function pasilloEntreFilas(): number {
  const s = sombraUnitaria(posicionSol(DIA_DE_EPOCA.diciembre, 600));
  const hacia = s ? Math.abs(s.y) : 1.5;
  return (HUELLA.alto - HUELLA.bajo) * hacia;
}

export function acomodar(
  frente: number,
  fondo: number,
  calle: Orientacion,
  esquina: Esquina,
  paneles: number,
): Techo {
  const { ancho, largo } = medidasDeLosa(frente, fondo, calle);
  const tinaco = centroTinaco(esquina, ancho, largo);
  const pasillo = pasilloEntreFilas();

  const util = ancho - 2 * ORILLA;
  const columnas = Math.max(0, Math.floor((util + ENTRE_PANELES) / (HUELLA.ancho + ENTRE_PANELES)));
  const usado = columnas * HUELLA.ancho + Math.max(0, columnas - 1) * ENTRE_PANELES;
  const x0 = ORILLA + (util - usado) / 2;

  const lugares: Rect[] = [];
  const sombreados: Rect[] = [];
  // Se empieza por la fila del sur: ahí ninguna otra le hace sombra.
  for (let y = largo - ORILLA - HUELLA.fondo; y >= ORILLA - 1e-6; y -= HUELLA.fondo + pasillo) {
    for (let c = 0; c < columnas; c++) {
      const r = { x: x0 + c * (HUELLA.ancho + ENTRE_PANELES), y, w: HUELLA.ancho, h: HUELLA.fondo };
      if (loTapaElTinaco(r, tinaco)) sombreados.push(r);
      else lugares.push(r);
    }
  }

  return {
    ancho,
    largo,
    calle,
    tinaco,
    colocados: lugares.slice(0, paneles),
    libres: lugares.slice(paneles),
    sombreados,
    capacidad: lugares.length,
    pasillo,
  };
}

/** Cerco convexo (cadena monótona de Andrew). */
function cerco(puntos: Punto[]): Punto[] {
  const p = [...puntos].sort((a, b) => a.x - b.x || a.y - b.y);
  if (p.length < 3) return p;
  const cruz = (o: Punto, a: Punto, b: Punto) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const abajo: Punto[] = [];
  for (const q of p) {
    while (abajo.length >= 2 && cruz(abajo[abajo.length - 2], abajo[abajo.length - 1], q) <= 0) abajo.pop();
    abajo.push(q);
  }
  const arriba: Punto[] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i];
    while (arriba.length >= 2 && cruz(arriba[arriba.length - 2], arriba[arriba.length - 1], q) <= 0)
      arriba.pop();
    arriba.push(q);
  }
  return [...abajo.slice(0, -1), ...arriba.slice(0, -1)];
}

/** La sombra de un panel inclinado: su borde de arriba (al norte) proyecta más. */
export function sombraDePanel(r: Rect, s: Punto): Punto[] {
  const base = [
    { x: r.x, y: r.y + r.h, alto: HUELLA.bajo },
    { x: r.x + r.w, y: r.y + r.h, alto: HUELLA.bajo },
    { x: r.x, y: r.y, alto: HUELLA.alto },
    { x: r.x + r.w, y: r.y, alto: HUELLA.alto },
  ];
  const puntos: Punto[] = [];
  for (const b of base) {
    puntos.push({ x: b.x, y: b.y });
    puntos.push({ x: b.x + s.x * b.alto, y: b.y + s.y * b.alto });
  }
  return cerco(puntos);
}

export function sombraDeTinaco(c: Punto, s: Punto): Punto[] {
  const puntos: Punto[] = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const x = c.x + TINACO.radio * Math.cos(a);
    const y = c.y + TINACO.radio * Math.sin(a);
    puntos.push({ x, y }, { x: x + s.x * TINACO.alto, y: y + s.y * TINACO.alto });
  }
  return cerco(puntos);
}

/** Medidas de losa típicas para no empezar en blanco. */
export const FRENTES = [8, 10, 12, 15] as const;
export const FONDOS = [10, 12, 15, 18, 20] as const;
