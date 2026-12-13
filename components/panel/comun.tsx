"use client";

import { useSyncExternalStore } from "react";
import { hoyEnHermosillo } from "@/lib/fechas";
import { negocio } from "@/lib/negocio";
import type { Etapa } from "@/lib/panel/datos";
import { nombreEtapa } from "@/lib/panel/datos";

const nada = () => () => {};
/** Hoy en Hermosillo; `null` en el servidor. */
export const useHoy = () => useSyncExternalStore(nada, hoyEnHermosillo, () => null);

export function Cargando() {
  return (
    <div role="status" className="py-24 text-center text-tinta-suave">
      Cargando el panel…
    </div>
  );
}

export function Titulo({ children, detalle }: { children: React.ReactNode; detalle?: React.ReactNode }) {
  return (
    <div className="mb-8">
      <h1 className="font-letrero text-4xl leading-none font-bold sm:text-5xl">{children}</h1>
      {detalle && <p className="mt-2 text-[15px] text-tinta-suave">{detalle}</p>}
    </div>
  );
}

const ESTILO_ETAPA: Record<Etapa, string> = {
  visita: "bg-sol-claro",
  propuesta: "bg-[#dfe6f5]",
  firmado: "bg-[#d5ecdf]",
  instalacion: "bg-[#d5ecdf]",
  cfe: "bg-[#f6dfd2]",
  generando: "bg-verde text-white",
  perdido: "bg-caliche-oscuro text-tinta-suave",
};

export function EtiquetaEtapa({ etapa }: { etapa: Etapa }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-[13px] font-semibold whitespace-nowrap ${ESTILO_ETAPA[etapa]}`}
    >
      {nombreEtapa(etapa)}
    </span>
  );
}

/** "6621234567" → "662 123 4567" */
export const telefonoBonito = (d: string) => `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;

/** WhatsApp al cliente (no a la empresa), con el mensaje ya escrito. */
export const whatsappA = (telefono: string, mensaje: string) =>
  `https://wa.me/52${telefono}?text=${encodeURIComponent(mensaje)}`;

export const primerNombre = (nombre: string) => nombre.split(" ")[0];

export function firma() {
  return `\n\n${negocio.nombreLegal} · ${negocio.telefono}`;
}

/** $192,900 → "$193 mil"; $1,250,000 → "$1.25 M". */
export function dineroCorto(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2).replace(/\.?0+$/, "")} M`;
  return `$${Math.round(n / 1000)} mil`;
}
