import type { Tarifa } from "@/lib/tarifa";

/**
 * Las visitas técnicas que se piden desde el sitio. En la demo se guardan en
 * el navegador de quien las pide (no hay servidor), para que pueda verlas
 * llegar al panel del instalador.
 */

export type Turno = "mañana" | "tarde";

export type Solicitud = {
  id: string;
  /** Fecha y hora ISO en que se pidió. */
  creada: string;
  nombre: string;
  telefono: string;
  colonia: string;
  /** Día pedido para la visita, AAAA-MM-DD. */
  dia: string;
  turno: Turno;
  pago: number;
  tarifa: Tarifa;
  paneles: number;
  precio: number;
};

export const CLAVE = "mediodia-solicitudes";

export function leerSolicitudes(): Solicitud[] {
  try {
    const crudo = localStorage.getItem(CLAVE);
    return crudo ? (JSON.parse(crudo) as Solicitud[]) : [];
  } catch {
    return [];
  }
}

export function guardarSolicitud(s: Omit<Solicitud, "id" | "creada">): Solicitud {
  const nueva: Solicitud = {
    ...s,
    id: `s${Date.now().toString(36)}`,
    creada: new Date().toISOString(),
  };
  try {
    localStorage.setItem(CLAVE, JSON.stringify([nueva, ...leerSolicitudes()]));
  } catch {
    // Sin almacenamiento (modo privado estricto): el WhatsApp se abre igual.
  }
  return nueva;
}
