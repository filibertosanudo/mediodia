"use client";

import { createContext, useContext, useMemo, useState } from "react";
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

export function useCalculo(): Calculo {
  const c = useContext(Contexto);
  if (!c) throw new Error("useCalculo va dentro de ProveedorCalculo");
  return c;
}
