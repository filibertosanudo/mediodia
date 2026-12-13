"use client";

import { useId, useMemo, useState } from "react";
import { useCalculo } from "@/components/Calculo";
import { DIA_DE_EPOCA, hora, posicionSol, sombraUnitaria, type Epoca } from "@/lib/sol";
import {
  acomodar,
  FONDOS,
  FRENTES,
  sombraDePanel,
  sombraDeTinaco,
  TINACO,
  type Esquina,
  type Orientacion,
  type Punto,
} from "@/lib/techo";

const ORIENTACIONES: Orientacion[] = ["norte", "sur", "oriente", "poniente"];
const EPOCAS: { valor: Epoca; nombre: string }[] = [
  { valor: "junio", nombre: "Junio" },
  { valor: "marzo", nombre: "Marzo y septiembre" },
  { valor: "diciembre", nombre: "Diciembre" },
];
const ESQUINAS: { valor: Esquina; nombre: string }[] = [
  { valor: "no", nombre: "noroeste" },
  { valor: "ne", nombre: "noreste" },
  { valor: "so", nombre: "suroeste" },
  { valor: "se", nombre: "sureste" },
];

const MARGEN = 2.6;
const poligono = (p: Punto[]) => p.map((q) => `${q.x.toFixed(3)},${q.y.toFixed(3)}`).join(" ");

export default function Techo() {
  const { paneles } = useCalculo();
  const id = useId();
  const [frente, setFrente] = useState<number>(10);
  const [fondo, setFondo] = useState<number>(15);
  const [calle, setCalle] = useState<Orientacion>("sur");
  const [esquina, setEsquina] = useState<Esquina>("no");
  const [epoca, setEpoca] = useState<Epoca>("diciembre");
  const [minutos, setMinutos] = useState(600);

  const techo = useMemo(
    () => acomodar(frente, fondo, calle, esquina, paneles),
    [frente, fondo, calle, esquina, paneles],
  );
  const sol = posicionSol(DIA_DE_EPOCA[epoca], minutos);
  const sombra = sombraUnitaria(sol);
  const { ancho, largo } = techo;
  const faltan = paneles - techo.colocados.length;
  const filas = new Set(techo.colocados.map((r) => r.y.toFixed(3))).size;

  const caja = { x: -MARGEN, y: -MARGEN, w: ancho + 2 * MARGEN, h: largo + 2 * MARGEN };
  // El sol se dibuja en la orilla del dibujo, del lado de donde viene.
  const centro = { x: ancho / 2, y: largo / 2 };
  const az = (sol.azimut * Math.PI) / 180;
  const dir = { x: Math.sin(az), y: -Math.cos(az) };
  const alcance = Math.min(
    (caja.w / 2 - 0.75) / Math.max(1e-6, Math.abs(dir.x)),
    (caja.h / 2 - 0.75) / Math.max(1e-6, Math.abs(dir.y)),
  );
  const posSol = { x: centro.x + dir.x * alcance, y: centro.y + dir.y * alcance };

  const lineaCalle = {
    norte: { x1: 0, y1: -0.9, x2: ancho, y2: -0.9, tx: ancho / 2, ty: -1.35 },
    sur: { x1: 0, y1: largo + 0.9, x2: ancho, y2: largo + 0.9, tx: ancho / 2, ty: largo + 1.75 },
    oriente: { x1: ancho + 0.9, y1: 0, x2: ancho + 0.9, y2: largo, tx: ancho + 1.6, ty: largo / 2 },
    poniente: { x1: -0.9, y1: 0, x2: -0.9, y2: largo, tx: -1.6, ty: largo / 2 },
  }[calle];

  return (
    <section id="techo" aria-labelledby={`${id}-t`} className="scroll-mt-4 bg-white">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <h2 id={`${id}-t`} className="font-letrero text-4xl leading-none font-bold sm:text-5xl">
          Así quedarían en tu techo
        </h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-tinta-suave">
          Tu losa vista desde arriba. Los paneles van mirando al sur e inclinados 20°, con espacio entre filas
          para que una no le dé sombra a la otra, y lejos de donde el tinaco les tapa el sol en invierno.
        </p>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <figure className="min-w-0">
            <div className="relative mx-auto max-w-[640px]">
              <svg
                viewBox={`${caja.x} ${caja.y} ${caja.w} ${caja.h}`}
                className="block w-full"
                role="img"
                aria-labelledby={`${id}-r`}
              >
                <defs>
                  <pattern
                    id={`${id}-rayas`}
                    width="0.35"
                    height="0.35"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(45)"
                  >
                    <line x1="0" y1="0" x2="0" y2="0.35" stroke="#b3301a" strokeWidth="0.07" />
                  </pattern>
                </defs>
                <rect x={caja.x} y={caja.y} width={caja.w} height={caja.h} fill="#eef0ea" />
                <line {...lineaCalle} stroke="#4b5468" strokeWidth="0.08" strokeDasharray="0.4 0.3" />
                <text
                  x={lineaCalle.tx}
                  y={lineaCalle.ty}
                  fontSize="0.5"
                  fill="#4b5468"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={
                    calle === "oriente" || calle === "poniente"
                      ? `rotate(-90 ${lineaCalle.tx} ${lineaCalle.ty})`
                      : undefined
                  }
                >
                  Calle
                </text>

                <rect
                  x="0"
                  y="0"
                  width={ancho}
                  height={largo}
                  fill="#f8f8f4"
                  stroke="#172033"
                  strokeWidth="0.16"
                />

                {techo.libres.map((r, i) => (
                  <rect
                    key={`l${i}`}
                    x={r.x}
                    y={r.y}
                    width={r.w}
                    height={r.h}
                    fill="none"
                    stroke="#9aa1ae"
                    strokeWidth="0.04"
                    strokeDasharray="0.18 0.12"
                  />
                ))}
                {techo.sombreados.map((r, i) => (
                  <rect
                    key={`s${i}`}
                    x={r.x}
                    y={r.y}
                    width={r.w}
                    height={r.h}
                    fill={`url(#${id}-rayas)`}
                    stroke="#b3301a"
                    strokeWidth="0.04"
                  />
                ))}
                {techo.colocados.map((r, i) => (
                  <g key={`p${i}`}>
                    <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="#2b3d63" />
                    {[1, 2, 3, 4, 5].map((k) => (
                      <line
                        key={k}
                        x1={r.x}
                        x2={r.x + r.w}
                        y1={r.y + (r.h * k) / 6}
                        y2={r.y + (r.h * k) / 6}
                        stroke="#5d74a6"
                        strokeWidth="0.025"
                      />
                    ))}
                    <line
                      x1={r.x + r.w / 2}
                      x2={r.x + r.w / 2}
                      y1={r.y}
                      y2={r.y + r.h}
                      stroke="#5d74a6"
                      strokeWidth="0.025"
                    />
                    {/* El borde alto del panel, el del norte. */}
                    <line x1={r.x} x2={r.x + r.w} y1={r.y} y2={r.y} stroke="#172033" strokeWidth="0.09" />
                  </g>
                ))}

                {sombra && (
                  <g fill="#172033" opacity="0.2">
                    {techo.colocados.map((r, i) => (
                      <polygon key={i} points={poligono(sombraDePanel(r, sombra))} />
                    ))}
                    <polygon points={poligono(sombraDeTinaco(techo.tinaco, sombra))} />
                  </g>
                )}

                <circle
                  cx={techo.tinaco.x}
                  cy={techo.tinaco.y}
                  r={TINACO.radio}
                  fill="#fff"
                  stroke="#172033"
                  strokeWidth="0.1"
                />
                <circle cx={techo.tinaco.x} cy={techo.tinaco.y} r={0.14} fill="#172033" />

                {/* Norte. */}
                <g transform={`translate(${ancho + MARGEN - 0.9} ${-MARGEN + 1.1})`}>
                  <polygon points="0,-0.75 0.32,0.35 0,0.15 -0.32,0.35" fill="#172033" />
                  <text y="0.95" fontSize="0.5" textAnchor="middle" fill="#172033" fontWeight="700">
                    N
                  </text>
                </g>

                {sol.altura > 0 && (
                  <g>
                    <line
                      x1={posSol.x}
                      y1={posSol.y}
                      x2={posSol.x - dir.x * 1.1}
                      y2={posSol.y - dir.y * 1.1}
                      stroke="#172033"
                      strokeWidth="0.06"
                    />
                    <circle
                      cx={posSol.x}
                      cy={posSol.y}
                      r="0.55"
                      fill="#ffc629"
                      stroke="#172033"
                      strokeWidth="0.1"
                    />
                  </g>
                )}
              </svg>

              {/* Botones en cada esquina para mover el tinaco. */}
              {ESQUINAS.map((e) => {
                const enX = e.valor.endsWith("o") ? 0 : ancho;
                const enY = e.valor.startsWith("n") ? 0 : largo;
                const activo = esquina === e.valor;
                return (
                  <button
                    key={e.valor}
                    type="button"
                    aria-pressed={activo}
                    aria-label={`Tinaco en la esquina ${e.nombre}`}
                    onClick={() => setEsquina(e.valor)}
                    className={`absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full ${
                      activo ? "pointer-events-none" : "hover:bg-sol-claro"
                    }`}
                    style={{
                      left: `${((enX - caja.x) / caja.w) * 100}%`,
                      top: `${((enY - caja.y) / caja.h) * 100}%`,
                    }}
                  >
                    {!activo && (
                      <span aria-hidden className="size-3.5 rounded-full border-2 border-tinta bg-white" />
                    )}
                  </button>
                );
              })}
            </div>
            <figcaption
              id={`${id}-r`}
              aria-live="polite"
              className="mx-auto mt-5 max-w-[640px] text-lg leading-relaxed"
            >
              {faltan > 0 ? (
                <>
                  En esta losa caben <strong>{techo.capacidad}</strong> de tus {paneles} paneles. En la visita
                  vemos si los demás van en la cochera o sobre una estructura más alta.
                </>
              ) : (
                <>
                  Tus <strong>{paneles} paneles</strong> ocupan {filas} {filas === 1 ? "fila" : "filas"} y
                  caben {techo.capacidad - paneles} más si un día gastas más luz.
                </>
              )}{" "}
              Entre filas quedan {techo.pasillo.toFixed(1).replace(".0", "")} m de pasillo para limpiarlos.
            </figcaption>
            <ul className="mx-auto mt-4 flex max-w-[640px] flex-wrap gap-x-5 gap-y-2 text-[14px] text-tinta-suave">
              <li className="inline-flex items-center gap-2">
                <span aria-hidden className="h-3 w-4 bg-celda" /> Panel
              </li>
              <li className="inline-flex items-center gap-2">
                <span aria-hidden className="h-3 w-4 border border-dashed border-[#9aa1ae]" /> Cabe uno más
              </li>
              {techo.sombreados.length > 0 && (
                <li className="inline-flex items-center gap-2">
                  <span
                    aria-hidden
                    className="h-3 w-4 border border-rojo"
                    style={{
                      background: "repeating-linear-gradient(45deg, #b3301a 0 1px, transparent 1px 4px)",
                    }}
                  />{" "}
                  El tinaco le haría sombra en invierno
                </li>
              )}
              <li className="inline-flex items-center gap-2">
                <span aria-hidden className="size-3.5 rounded-full border-2 border-tinta bg-white" /> Toca una
                esquina para mover el tinaco
              </li>
            </ul>
          </figure>

          <div className="space-y-7">
            <div className="grid grid-cols-2 gap-4">
              <Medida
                id={`${id}-frente`}
                nombre="Frente"
                valor={frente}
                opciones={FRENTES}
                cambiar={setFrente}
              />
              <Medida id={`${id}-fondo`} nombre="Fondo" valor={fondo} opciones={FONDOS} cambiar={setFondo} />
            </div>

            <fieldset>
              <legend className="font-semibold">Tu fachada mira al</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {ORIENTACIONES.map((o) => (
                  <button
                    key={o}
                    type="button"
                    aria-pressed={calle === o}
                    onClick={() => setCalle(o)}
                    className={`min-h-11 rounded-full border-2 border-tinta font-semibold ${
                      calle === o ? "bg-tinta text-sol" : "hover:bg-caliche"
                    }`}
                  >
                    {o[0].toUpperCase() + o.slice(1)}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="border-t-2 border-tinta pt-6">
              <legend className="sr-only">Época del año</legend>
              <p aria-hidden className="font-semibold">
                Las sombras en
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {EPOCAS.map((e) => (
                  <button
                    key={e.valor}
                    type="button"
                    aria-pressed={epoca === e.valor}
                    onClick={() => setEpoca(e.valor)}
                    className={`min-h-11 rounded-full border-2 border-tinta px-4 font-semibold ${
                      epoca === e.valor ? "bg-tinta text-sol" : "hover:bg-caliche"
                    }`}
                  >
                    {e.nombre}
                  </button>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor={`${id}-hora`} className="flex items-baseline justify-between font-semibold">
                <span>A las</span>
                <span className="cifras font-letrero text-3xl">{hora(minutos)}</span>
              </label>
              <input
                id={`${id}-hora`}
                type="range"
                min={420}
                max={1140}
                step={10}
                value={minutos}
                onChange={(e) => setMinutos(Number(e.target.value))}
                aria-valuetext={hora(minutos)}
                className="deslizador"
              />
              <p className="text-[15px] text-tinta-suave">
                {sol.altura <= 0
                  ? "A esa hora todavía no sale el sol o ya se metió."
                  : !sombra
                    ? "El sol está tan bajo que casi no genera."
                    : `El sol está a ${Math.round(sol.altura)}° sobre el horizonte.`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Medida({
  id,
  nombre,
  valor,
  opciones,
  cambiar,
}: {
  id: string;
  nombre: string;
  valor: number;
  opciones: readonly number[];
  cambiar: (n: number) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="font-semibold">
        {nombre}
      </label>
      <select
        id={id}
        value={valor}
        onChange={(e) => cambiar(Number(e.target.value))}
        className="mt-2 block min-h-11 w-full rounded-md border-2 border-tinta bg-white px-3 font-semibold"
      >
        {opciones.map((o) => (
          <option key={o} value={o}>
            {o} m
          </option>
        ))}
      </select>
    </div>
  );
}
