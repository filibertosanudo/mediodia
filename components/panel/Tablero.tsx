"use client";

import { useEffect, useId, useState } from "react";
import Detalle from "@/components/panel/Detalle";
import { Hoja } from "@/components/panel/Hoja";
import { Cargando, dineroCorto, Titulo, useHoy } from "@/components/panel/comun";
import { fechaRelativa } from "@/lib/fechas";
import { usePanel } from "@/lib/panel/almacen";
import { ETAPAS, ETAPAS_ABIERTAS, nombreEtapa, pendiente, type Cliente, type Etapa } from "@/lib/panel/datos";
import { pesos } from "@/lib/tarifa";

const sinAcentos = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export default function Tablero() {
  const datos = usePanel();
  const hoy = useHoy();
  const id = useId();
  const [busqueda, setBusqueda] = useState("");
  const [etapaMovil, setEtapaMovil] = useState<Etapa>("visita");
  const [abierto, setAbierto] = useState<string | null>(null);

  // Un enlace con #id (desde el resumen o el sitio) abre a ese cliente.
  useEffect(() => {
    const abrirDelHash = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      if (h) setAbierto(h);
    };
    abrirDelHash();
    window.addEventListener("hashchange", abrirDelHash);
    return () => window.removeEventListener("hashchange", abrirDelHash);
  }, []);

  if (!datos || !hoy) return <Cargando />;

  const q = sinAcentos(busqueda.trim());
  const digitos = q.replace(/\D/g, "");
  const visibles = datos.clientes.filter(
    (c) =>
      !q ||
      sinAcentos(`${c.nombre} ${c.colonia}`).includes(q) ||
      (digitos.length >= 3 && c.telefono.includes(digitos)),
  );
  const deEtapa = (e: Etapa) => visibles.filter((c) => c.etapa === e);
  const cliente = abierto ? datos.clientes.find((c) => c.id === abierto) : undefined;

  const abrir = (c: Cliente) => {
    history.replaceState(null, "", `#${c.id}`);
    setAbierto(c.id);
  };
  const cerrar = () => {
    history.replaceState(null, "", location.pathname);
    setAbierto(null);
  };

  return (
    <>
      <Titulo
        detalle={`${datos.clientes.filter((c) => ETAPAS_ABIERTAS.includes(c.etapa)).length} en proceso`}
      >
        Clientes
      </Titulo>

      <div className="mb-6 max-w-md">
        <label htmlFor={`${id}-buscar`} className="block font-semibold">
          Buscar
        </label>
        <input
          id={`${id}-buscar`}
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Nombre, colonia o teléfono"
          className="mt-1 min-h-11 w-full rounded-md border-2 border-tinta bg-white px-3"
        />
      </div>

      {/* En el celular se ve una etapa a la vez. */}
      <div
        role="group"
        aria-label="Etapa"
        className={`mb-5 flex gap-2 overflow-x-auto pb-1 lg:hidden ${q ? "hidden" : ""}`}
      >
        {ETAPAS_ABIERTAS.map((e) => (
          <button
            key={e}
            type="button"
            aria-pressed={etapaMovil === e}
            onClick={() => setEtapaMovil(e)}
            className={`min-h-11 shrink-0 rounded-full border-2 border-tinta px-4 text-[15px] font-semibold whitespace-nowrap ${
              etapaMovil === e ? "bg-tinta text-sol" : "bg-white"
            }`}
          >
            {ETAPAS.find((x) => x.valor === e)!.corto} <span className="cifras">{deEtapa(e).length}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        {ETAPAS_ABIERTAS.map((e) => {
          const lista = deEtapa(e);
          return (
            <section
              key={e}
              aria-labelledby={`${id}-${e}`}
              className={`rounded-md bg-caliche-oscuro/60 p-3 ${
                // Al buscar se ven todas las etapas con resultados, también en el celular.
                (q ? lista.length > 0 : etapaMovil === e) ? "" : "max-lg:hidden"
              }`}
            >
              <h2 id={`${id}-${e}`} className="mb-3 flex items-baseline justify-between px-1 font-semibold">
                {nombreEtapa(e)}
                <span className="cifras text-tinta-suave">{lista.length}</span>
              </h2>
              <ul className="space-y-2.5">
                {lista.map((c) => (
                  <li key={c.id}>
                    <Tarjeta c={c} hoy={hoy} alAbrir={() => abrir(c)} />
                  </li>
                ))}
                {lista.length === 0 && (
                  <li className="px-1 py-4 text-[15px] text-tinta-suave">Nadie aquí.</li>
                )}
              </ul>
            </section>
          );
        })}
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        {(["generando", "perdido"] as Etapa[]).map((e) => (
          <section key={e} aria-labelledby={`${id}-${e}`}>
            <h2 id={`${id}-${e}`} className="font-letrero text-3xl font-bold">
              {e === "generando" ? "Ya generando" : "No siguieron"}
            </h2>
            <ul className="mt-3 border-t border-caliche-oscuro">
              {deEtapa(e).map((c) => (
                <li key={c.id} className="border-b border-caliche-oscuro">
                  <button
                    type="button"
                    onClick={() => abrir(c)}
                    className="flex min-h-12 w-full items-center justify-between gap-4 py-3 text-left hover:bg-white/60"
                  >
                    <span>
                      <span className="block font-semibold">{c.nombre}</span>
                      <span className="block text-[15px] text-tinta-suave">
                        {e === "perdido" ? c.motivo : `${c.colonia}, ${c.paneles} paneles`}
                      </span>
                    </span>
                    <span className="cifras shrink-0 text-[15px]">{dineroCorto(c.precio)}</span>
                  </button>
                </li>
              ))}
              {deEtapa(e).length === 0 && (
                <li className="py-3 text-[15px] text-tinta-suave">Nadie todavía.</li>
              )}
            </ul>
          </section>
        ))}
      </div>

      <Hoja abierta={Boolean(cliente)} alCerrar={cerrar} titulo={cliente?.nombre ?? "Cliente"}>
        {cliente && <Detalle key={cliente.id} c={cliente} hoy={hoy} />}
      </Hoja>
    </>
  );
}

function Tarjeta({ c, hoy, alAbrir }: { c: Cliente; hoy: string; alAbrir: () => void }) {
  const p = pendiente(c, hoy);
  return (
    <button
      type="button"
      onClick={alAbrir}
      className={`block w-full rounded-md border-2 bg-white p-3 text-left hover:border-tinta ${
        p?.urgente ? "border-rojo" : "border-transparent"
      }`}
    >
      <span className="flex items-start justify-between gap-2">
        <span className="font-semibold">{c.nombre}</span>
        {c.propio && <span className="shrink-0 rounded-full bg-sol px-2 text-[12px] font-semibold">Tú</span>}
      </span>
      <span className="block text-[14px] text-tinta-suave">
        {c.colonia}, {c.paneles} paneles
      </span>
      <span className="cifras mt-1 block text-[14px] font-semibold">{pesos(c.precio)}</span>
      {p && (
        <span
          className={`mt-2 block text-[14px] ${p.urgente ? "font-semibold text-rojo" : "text-tinta-suave"}`}
        >
          {p.texto}
          {!p.urgente && `, ${fechaRelativa(p.dia, hoy)}`}
        </span>
      )}
    </button>
  );
}
