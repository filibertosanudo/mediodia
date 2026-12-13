"use client";

import { useEffect, useState } from "react";
import { useCalculo } from "@/components/Calculo";
import { pesos } from "@/lib/tarifa";

/**
 * En el celular, una vez que se deja atrás la calculadora, abajo queda el
 * resumen del cálculo y el botón para agendar. Se esconde al llegar al
 * formulario, donde ya no hace falta.
 */
export default function BarraVisita() {
  const { paneles, ret } = useCalculo();
  const [pasoInicio, setPasoInicio] = useState(false);
  const [enVisita, setEnVisita] = useState(false);

  useEffect(() => {
    const inicio = document.getElementById("inicio");
    const visita = document.getElementById("visita");
    if (!inicio || !visita) return;
    // Una orilla del inicio que asome arriba no cuenta.
    const a = new IntersectionObserver(([e]) => setPasoInicio(!e.isIntersecting), {
      rootMargin: "-120px 0px 0px 0px",
    });
    // También se queda escondida después del formulario, sobre el pie.
    const b = new IntersectionObserver(([e]) =>
      setEnVisita(e.isIntersecting || e.boundingClientRect.top < 0),
    );
    a.observe(inicio);
    b.observe(visita);
    return () => {
      a.disconnect();
      b.disconnect();
    };
  }, []);

  const visible = pasoInicio && !enVisita;

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 border-t-2 border-tinta bg-sol px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] transition-transform duration-300 motion-reduce:transition-none md:hidden ${
        visible ? "translate-y-0" : "pointer-events-none translate-y-full"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[15px] leading-tight">
          <span className="block font-semibold">{paneles} paneles</span>
          <span className="cifras block">{pesos(ret.precio)}</span>
        </p>
        <a
          href="#visita"
          tabIndex={visible ? undefined : -1}
          className="inline-flex min-h-11 items-center rounded-full bg-tinta px-5 font-semibold text-sol"
        >
          Agendar visita gratis
        </a>
      </div>
    </div>
  );
}
