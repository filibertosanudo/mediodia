/**
 * Fechas en hora de Hermosillo. Los días se guardan como "AAAA-MM-DD" y se
 * calculan en UTC para que sumar días nunca tropiece con horarios de verano
 * (Sonora no cambia de horario, pero el navegador de quien visita sí puede).
 */

export const ZONA = "America/Hermosillo";

/** Hoy en Hermosillo, como AAAA-MM-DD. Solo existe en el navegador. */
export function hoyEnHermosillo(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA }).format(new Date());
}

/** La hora de Hermosillo ahora, como "14:05". */
export function horaEnHermosillo(): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: ZONA, hour: "2-digit", minute: "2-digit" }).format(
    new Date(),
  );
}

export function aFecha(dia: string): Date {
  const [a, m, d] = dia.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d));
}

export function sumarDias(dia: string, n: number): string {
  const f = aFecha(dia);
  f.setUTCDate(f.getUTCDate() + n);
  return f.toISOString().slice(0, 10);
}

/** Días de `desde` a `hasta`: positivo si `hasta` es después. */
export function diasEntre(desde: string, hasta: string): number {
  return Math.round((aFecha(hasta).getTime() - aFecha(desde).getTime()) / 86_400_000);
}

/** 0 es domingo. */
export function diaDeLaSemana(dia: string): number {
  return aFecha(dia).getUTCDay();
}

/** El lunes de la semana de `dia`. */
export function lunesDe(dia: string): string {
  return sumarDias(dia, -((diaDeLaSemana(dia) + 6) % 7));
}

const formato = (opciones: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("es-MX", { timeZone: "UTC", ...opciones });
const SEMANA_CORTA = formato({ weekday: "short" });
const SEMANA = formato({ weekday: "long" });
const MES = formato({ month: "long" });
const MES_CORTO = formato({ month: "short" });

/** "sáb" */
export function semanaCorta(dia: string): string {
  return SEMANA_CORTA.format(aFecha(dia)).replace(".", "");
}

/** "sábado 19 de diciembre", sin la coma que pone Intl. */
export function fechaLarga(dia: string): string {
  const f = aFecha(dia);
  return `${SEMANA.format(f)} ${f.getUTCDate()} de ${MES.format(f)}`;
}

/** "19 dic" */
export function fechaCorta(dia: string): string {
  const f = aFecha(dia);
  return `${f.getUTCDate()} ${MES_CORTO.format(f).replace(".", "")}`;
}

/** "hoy", "mañana", "ayer", "el jueves", "hace 5 días", "el 19 dic". */
export function fechaRelativa(dia: string, hoy: string): string {
  const n = diasEntre(hoy, dia);
  if (n === 0) return "hoy";
  if (n === 1) return "mañana";
  if (n === -1) return "ayer";
  if (n > 1 && n < 7) return `el ${SEMANA.format(aFecha(dia))}`;
  if (n < -1 && n > -8) return `hace ${-n} días`;
  return `el ${fechaCorta(dia)}`;
}
