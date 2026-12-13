"use client";

import { useSyncExternalStore } from "react";
import { fechaLarga, hoyEnHermosillo } from "@/lib/fechas";
import {
  nombreEtapa,
  recorrer,
  sembrar,
  type Cliente,
  type DatosPanel,
  type Etapa,
  type Hito,
} from "@/lib/panel/datos";
import { CLAVE as CLAVE_SOLICITUDES, leerSolicitudes } from "@/lib/solicitudes";

/**
 * Los datos del panel en la demo: viven en el localStorage de quien la prueba,
 * así cada visitante tiene su propia copia y puede mover todo sin romper la de
 * nadie. Las visitas que se agendan en el sitio llegan aquí solas, y las
 * pestañas abiertas se enteran de los cambios de las otras.
 *
 * Todas las escrituras pasan por `cambiar`, que es lo que en producción se
 * vuelve una llamada al servidor.
 */

const CLAVE = "mediodia-panel";
const oyentes = new Set<() => void>();
let cache: DatosPanel | null = null;

function valido(x: unknown): x is DatosPanel {
  const d = x as DatosPanel;
  return Boolean(d && d.version === 1 && typeof d.dia === "string" && Array.isArray(d.clientes));
}

/** Las solicitudes del sitio que todavía no son clientes en el panel. */
function conSolicitudes(datos: DatosPanel): DatosPanel {
  const ya = new Set(datos.clientes.map((c) => c.id));
  const nuevas: Cliente[] = leerSolicitudes()
    .filter((s) => !ya.has(s.id))
    .map((s) => ({
      id: s.id,
      nombre: s.nombre,
      telefono: s.telefono,
      colonia: s.colonia,
      origen: s.referido ? ("referido" as const) : ("calculadora" as const),
      ...(s.referido && { referidoPor: s.referido }),
      etapa: "visita" as const,
      pago: s.pago,
      tarifa: s.tarifa,
      paneles: s.paneles,
      precio: s.precio,
      fechas: { solicitud: s.creada.slice(0, 10), visita: s.dia },
      turnoVisita: s.turno,
      notas: [
        {
          id: `${s.id}n0`,
          dia: hoyEnHermosillo(),
          texto:
            `Agendó desde la calculadora del sitio para el ${fechaLarga(s.dia)} en la ${s.turno}.` +
            (s.referido ? " Llegó con el enlace de recomendación de un cliente." : ""),
          sistema: true,
        },
      ],
      propio: true,
    }));
  return nuevas.length ? { ...datos, clientes: [...nuevas, ...datos.clientes] } : datos;
}

function leer(): DatosPanel {
  if (cache) {
    // Una visita agendada en el sitio, en esta misma pestaña, entra sin recargar.
    const conNuevas = conSolicitudes(cache);
    if (conNuevas !== cache) {
      cache = conNuevas;
      guardar(cache);
    }
    return cache;
  }
  const hoy = hoyEnHermosillo();
  let datos: DatosPanel | null = null;
  try {
    const crudo = JSON.parse(localStorage.getItem(CLAVE) ?? "null");
    if (valido(crudo)) datos = recorrer(crudo, hoy);
  } catch {
    // Datos dañados o localStorage bloqueado: se empieza de nuevo.
  }
  cache = conSolicitudes(datos ?? sembrar(hoy));
  guardar(cache);
  return cache;
}

function guardar(datos: DatosPanel) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(datos));
  } catch {
    // Modo privado o sin espacio: la demo sigue funcionando en memoria.
  }
}

function suscribir(avisar: () => void) {
  oyentes.add(avisar);
  const deOtraPestana = (e: StorageEvent) => {
    if (e.key !== CLAVE && e.key !== CLAVE_SOLICITUDES) return;
    cache = null;
    avisar();
  };
  window.addEventListener("storage", deOtraPestana);
  return () => {
    oyentes.delete(avisar);
    window.removeEventListener("storage", deOtraPestana);
  };
}

/** Los datos del panel; `null` mientras se dibuja en el servidor. */
export function usePanel(): DatosPanel | null {
  return useSyncExternalStore(suscribir, leer, () => null);
}

function cambiar(fn: (d: DatosPanel) => DatosPanel) {
  cache = fn(leer());
  guardar(cache);
  oyentes.forEach((o) => o());
}

function cambiarCliente(id: string, fn: (c: Cliente) => Cliente) {
  cambiar((d) => ({ ...d, clientes: d.clientes.map((c) => (c.id === id ? fn(c) : c)) }));
}

const nuevoId = () => `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const nota = (texto: string, sistema = false) => ({ id: nuevoId(), dia: hoyEnHermosillo(), texto, sistema });

/** El hito que se fecha hoy al llegar a cada etapa, si no lo tenía. */
const HITO_DE_ETAPA: Partial<Record<Etapa, Hito>> = {
  propuesta: "propuesta",
  firmado: "firma",
  cfe: "ingresoCfe",
  generando: "medidor",
};

export function moverEtapa(id: string, etapa: Etapa, motivo?: string) {
  const hoy = hoyEnHermosillo();
  cambiarCliente(id, (c) => {
    if (c.etapa === etapa) return c;
    const fechas = { ...c.fechas };
    const hito = HITO_DE_ETAPA[etapa];
    if (hito && !fechas[hito]) fechas[hito] = hoy;
    if (etapa === "propuesta" && fechas.visita && fechas.visita > hoy) fechas.visita = hoy;
    if (etapa === "cfe" && (!fechas.instalacion || fechas.instalacion > hoy)) fechas.instalacion = hoy;
    return {
      ...c,
      etapa,
      fechas,
      motivo: etapa === "perdido" ? motivo || c.motivo : undefined,
      notas: [nota(`Pasó a "${nombreEtapa(etapa)}".`, true), ...c.notas],
    };
  });
}

/** Pone o quita la fecha de un paso. Con el medidor puesto, el cliente ya está generando. */
export function marcarHito(id: string, hito: Hito, dia: string | null) {
  cambiarCliente(id, (c) => {
    const fechas = { ...c.fechas };
    if (dia) fechas[hito] = dia;
    else delete fechas[hito];
    let etapa = c.etapa;
    if (hito === "medidor" && dia && c.etapa === "cfe") etapa = "generando";
    if (hito === "medidor" && !dia && c.etapa === "generando") etapa = "cfe";
    return { ...c, fechas, etapa };
  });
}

export function programarInstalacion(id: string, dia: string) {
  cambiarCliente(id, (c) => ({
    ...c,
    fechas: { ...c.fechas, instalacion: dia },
    notas: [nota(`Instalación programada para el ${fechaLarga(dia)}.`, true), ...c.notas],
  }));
}

export function agregarNota(id: string, texto: string) {
  cambiarCliente(id, (c) => ({ ...c, notas: [nota(texto), ...c.notas] }));
}

/** El primer recibo de CFE que le llegó con paneles. */
export function registrarRecibo(id: string, dia: string, monto: number) {
  cambiarCliente(id, (c) => ({
    ...c,
    primerRecibo: { dia, monto },
    notas: [nota(`Primer recibo con paneles: $${monto.toLocaleString("es-MX")}.`, true), ...c.notas],
  }));
}

export function marcarLimpieza(id: string) {
  const hoy = hoyEnHermosillo();
  cambiarCliente(id, (c) => ({
    ...c,
    ultimaLimpieza: hoy,
    notas: [nota("Limpieza de paneles hecha.", true), ...c.notas],
  }));
}

export function reiniciarDemo() {
  try {
    localStorage.removeItem(CLAVE_SOLICITUDES);
  } catch {
    // Nada que borrar.
  }
  cambiar(() => sembrar(hoyEnHermosillo()));
}
