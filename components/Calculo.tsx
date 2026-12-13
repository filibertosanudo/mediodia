"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { panelesParaTodo, retorno, simular, type Retorno, type Simulacion, type Tarifa } from "@/lib/tarifa";

/**
 * Lo que la persona escribió (su recibo) y lo que eligió (cuántos paneles),
 * compartido por el inicio, la propuesta, el techo y el formulario de visita.
 */
type Calculo = {
  pago: number;
  setPago: (n: number) => void;
  tarifa: Tarifa;
  setTarifa: (t: Tarifa) => void;
  /** Los que eligió con el deslizador; si no ha movido nada, los recomendados. */
  paneles: number;
  setPaneles: (n: number | null) => void;
  recomendados: number;
  /** Si los paneles son los recomendados o los movió. */
  movidos: boolean;
  sim: Simulacion;
  ret: Retorno;
};

const Contexto = createContext<Calculo | null>(null);

export const PAGO_INICIAL = 8400;
export const PAGO_MINIMO = 800;
export const PAGO_MAXIMO = 90000;

export function ProveedorCalculo({ children }: { children: React.ReactNode }) {
  const [pago, setPagoCrudo] = useState(PAGO_INICIAL);
  const [tarifa, setTarifa] = useState<Tarifa>("1F");
  const [elegidos, setPaneles] = useState<number | null>(null);

  // Un cálculo compartido llega como ?recibo=8400&tarifa=DAC&paneles=12 y se abre tal cual.
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const recibo = Number(q.get("recibo"));
    const t = q.get("tarifa");
    const n = Number(q.get("paneles"));
    if (!recibo && !t && !n) return;
    /* eslint-disable react-hooks/set-state-in-effect -- se lee la URL una sola vez, ya en el navegador */
    if (recibo >= PAGO_MINIMO && recibo <= PAGO_MAXIMO) setPagoCrudo(Math.round(recibo));
    if (t === "1F" || t === "DAC") setTarifa(t);
    if (n >= 1 && n <= 200) setPaneles(Math.round(n));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const valor = useMemo(() => {
    const valido = Math.min(PAGO_MAXIMO, Math.max(PAGO_MINIMO, pago || PAGO_MINIMO));
    const recomendados = panelesParaTodo(valido, tarifa);
    const paneles = elegidos ?? recomendados;
    const sim = simular(valido, tarifa, paneles);
    return { recomendados, paneles, sim, ret: retorno(sim, paneles) };
  }, [pago, tarifa, elegidos]);

  const calculo: Calculo = {
    pago,
    // Un recibo distinto pide otra cantidad de paneles: se vuelve a la recomendada.
    setPago: (n) => {
      setPagoCrudo(n);
      setPaneles(null);
    },
    tarifa,
    setTarifa: (t) => {
      setTarifa(t);
      setPaneles(null);
    },
    setPaneles,
    movidos: elegidos !== null && elegidos !== valor.recomendados,
    ...valor,
  };

  return <Contexto value={calculo}>{children}</Contexto>;
}

/** El enlace que abre la página con este mismo cálculo. */
export function enlaceDelCalculo(c: Pick<Calculo, "pago" | "tarifa" | "paneles" | "movidos">): string {
  const q = new URLSearchParams({ recibo: String(c.pago), tarifa: c.tarifa });
  if (c.movidos) q.set("paneles", String(c.paneles));
  return `${location.origin}/?${q}#propuesta`;
}

export function useCalculo(): Calculo {
  const c = useContext(Contexto);
  if (!c) throw new Error("useCalculo va dentro de ProveedorCalculo");
  return c;
}
