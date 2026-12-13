/**
 * Posición del sol en Hermosillo. Fórmulas solares de uso común (declinación
 * de Cooper, ecuación del tiempo de Spencer simplificada): de sobra precisas
 * para dibujar sombras sobre un techo.
 */

export const HERMOSILLO = { latitud: 29.07, longitud: -110.96, husoHorario: -7 } as const;

export type Epoca = "junio" | "marzo" | "diciembre";

/** Un día representativo de cada época, como día del año. */
export const DIA_DE_EPOCA: Record<Epoca, number> = {
  junio: 172,
  marzo: 80,
  diciembre: 355,
};

const rad = (g: number) => (g * Math.PI) / 180;
const grad = (r: number) => (r * 180) / Math.PI;
const normal360 = (g: number) => ((g % 360) + 360) % 360;

export type PosicionSol = {
  /** Grados sobre el horizonte; negativo es de noche. */
  altura: number;
  /** Rumbo en grados desde el norte, en el sentido del reloj (90 = oriente). */
  azimut: number;
};

/** Dónde está el sol a una hora de reloj de Hermosillo (minutos desde medianoche). */
export function posicionSol(dia: number, minutos: number, lugar = HERMOSILLO): PosicionSol {
  const declinacion = 23.44 * Math.sin(rad((360 / 365) * (284 + dia)));
  const b = rad((360 / 365) * (dia - 81));
  const ecuacionTiempo = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const meridiano = 15 * lugar.husoHorario;
  const minutosSolares = minutos + 4 * (lugar.longitud - meridiano) + ecuacionTiempo;
  const anguloHorario = rad(15 * (minutosSolares / 60 - 12));

  const lat = rad(lugar.latitud);
  const dec = rad(declinacion);
  const senoAltura = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(anguloHorario);
  const altura = grad(Math.asin(senoAltura));
  const azimut = normal360(
    grad(
      Math.atan2(
        -Math.sin(anguloHorario),
        Math.tan(dec) * Math.cos(lat) - Math.sin(lat) * Math.cos(anguloHorario),
      ),
    ),
  );
  return { altura, azimut };
}

/**
 * Hacia dónde y qué tan larga cae la sombra de algo de 1 m de alto, en metros
 * sobre el plano (x al oriente, y al sur, como se dibuja en pantalla).
 * Null si el sol está muy bajo para que la sombra cuente.
 */
export function sombraUnitaria(sol: PosicionSol): { x: number; y: number } | null {
  if (sol.altura < 4) return null;
  const largo = 1 / Math.tan(rad(sol.altura));
  // La sombra va al lado contrario del sol.
  const rumbo = rad(sol.azimut + 180);
  return { x: largo * Math.sin(rumbo), y: -largo * Math.cos(rumbo) };
}

/** 970 → "4:10 p. m."; se redondea a 5 minutos. */
export function hora(minutos: number): string {
  const m = Math.round(minutos / 5) * 5;
  const h24 = Math.floor(m / 60) % 24;
  const min = m % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(min).padStart(2, "0")} ${h24 < 12 ? "a. m." : "p. m."}`;
}
