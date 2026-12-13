import Link from "next/link";
import { enlaceWhatsApp, negocio } from "@/lib/negocio";
import { pesos } from "@/lib/tarifa";

/** `fondo` es el color de lo que hay detrás: con él se dibujan las líneas entre celdas. */
export function Logo({ className = "", fondo = "var(--color-sol)" }: { className?: string; fondo?: string }) {
  // El sol a mediodía, alto sobre un panel inclinado.
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <circle cx="22" cy="8" r="5.5" fill="currentColor" />
      <polygon points="2,29 9,17 27,17 20,29" fill="currentColor" />
      <path d="M11.5 17 6 29M18 17l-5 12M23.5 17 19 29M4.5 23.5h19" stroke={fondo} strokeWidth="1.3" />
    </svg>
  );
}

export function Encabezado() {
  return (
    <header className="bg-sol">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 pt-5 sm:px-8">
        <Link href="/" className="flex min-h-11 items-center gap-2.5">
          <Logo className="size-9" />
          <span className="font-letrero text-[1.7rem] leading-none font-black">Mediodía</span>
        </Link>
        <nav aria-label="Secciones" className="hidden md:block">
          <ul className="flex items-center gap-7 font-semibold">
            <li>
              <Link href="/#propuesta" className="underline-offset-4 hover:underline">
                Tu propuesta
              </Link>
            </li>
            <li>
              <Link href="/#techo" className="underline-offset-4 hover:underline">
                Tu techo
              </Link>
            </li>
            <li>
              <Link href="/#instalaciones" className="underline-offset-4 hover:underline">
                Instalaciones
              </Link>
            </li>
            <li>
              <Link href="/#preguntas" className="underline-offset-4 hover:underline">
                Preguntas
              </Link>
            </li>
          </ul>
        </nav>
        <Link
          href="/#visita"
          className="inline-flex min-h-11 items-center rounded-full bg-tinta px-5 font-semibold text-sol hover:bg-celda"
        >
          Agendar visita
        </Link>
      </div>
    </header>
  );
}

const INSTALACIONES = [
  {
    colonia: "Pitic",
    anio: 2025,
    paneles: 22,
    antes: 31400,
    despues: 118,
    nota: "Estaba en DAC; un año después CFE la regresó a 1F.",
  },
  {
    colonia: "La Encantada",
    anio: 2025,
    paneles: 18,
    antes: 12600,
    despues: 104,
    nota: "Con alberca y cinco minisplits.",
  },
  {
    colonia: "Villa de Seris",
    anio: 2024,
    paneles: 14,
    antes: 9120,
    despues: 96,
    nota: "Casa de una planta de 1985, losa reforzada antes de instalar.",
  },
  {
    colonia: "Real del Arco",
    anio: 2026,
    paneles: 12,
    antes: 5900,
    despues: 92,
    nota: "A 36 meses sin enganche, con dos paneles más para el carro eléctrico.",
  },
  {
    colonia: "Los Lagos",
    anio: 2025,
    paneles: 10,
    antes: 4780,
    despues: 88,
    nota: "Tinaco movido para ganar una fila más.",
  },
  {
    colonia: "Santa Fe",
    anio: 2024,
    paneles: 8,
    antes: 3650,
    despues: 74,
    nota: "Departamento en planta alta, con permiso del condominio.",
  },
];

export function Instalaciones() {
  return (
    <section id="instalaciones" aria-labelledby="instalaciones-t" className="scroll-mt-4 bg-caliche">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <h2 id="instalaciones-t" className="font-letrero text-4xl leading-none font-bold sm:text-5xl">
          Recibos de julio y agosto, antes y después
        </h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-tinta-suave">
          Algunas de las casas que instalamos en Hermosillo, con su recibo más caro del año antes y después de
          los paneles.
        </p>
        <ul className="mt-10 border-t-2 border-tinta">
          {INSTALACIONES.map((c) => (
            <li
              key={c.colonia}
              className="grid gap-x-8 gap-y-2 border-b border-caliche-oscuro py-5 sm:grid-cols-[1fr_auto] lg:grid-cols-[14rem_1fr_auto]"
            >
              <div>
                <p className="font-letrero text-2xl leading-tight font-bold">{c.colonia}</p>
                <p className="text-[15px] text-tinta-suave">
                  {c.paneles} paneles, {c.anio}
                </p>
              </div>
              <p className="text-[15px] leading-relaxed text-tinta-suave sm:order-3 sm:col-span-2 lg:order-none lg:col-span-1 lg:self-center">
                {c.nota}
              </p>
              <p className="cifras flex items-baseline gap-3 sm:justify-end lg:self-center">
                <span className="text-lg text-tinta-suave line-through decoration-2">{pesos(c.antes)}</span>
                <span className="font-letrero text-4xl leading-none font-bold text-verde">
                  {pesos(c.despues)}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const PASOS = [
  {
    titulo: "Visita técnica",
    texto: "Revisamos tu losa, el tablero y tus recibos del último año. Es gratis y dura unos 40 minutos.",
  },
  {
    titulo: "Propuesta por escrito",
    texto:
      "En 48 horas te mandamos el precio final, el plano de los paneles y lo que vas a ahorrar, por WhatsApp.",
  },
  {
    titulo: "Instalación",
    texto:
      "Uno o dos días. La estructura va atornillada y sellada: no se rompe ni se perfora la losa sin impermeabilizar.",
  },
  {
    titulo: "Trámite con CFE",
    texto:
      "Lo hacemos nosotros. CFE cambia tu medidor por uno que cuenta lo que entra y lo que sale, en dos a cuatro semanas.",
  },
  {
    titulo: "Lo ves en tu celular",
    texto: "Cada panel reporta lo que genera. Si uno baja, te avisamos antes de que lo notes en el recibo.",
  },
];

export function Proceso() {
  return (
    <section aria-labelledby="proceso-t" className="bg-sol">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <h2 id="proceso-t" className="font-letrero text-4xl leading-none font-bold sm:text-5xl">
          De la visita al primer recibo
        </h2>
        <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
          {PASOS.map((p, i) => (
            <li key={p.titulo} className="border-t-[6px] border-tinta pt-4">
              <span className="font-letrero text-5xl leading-none font-black">{i + 1}</span>
              <h3 className="mt-3 text-lg font-bold">{p.titulo}</h3>
              <p className="mt-2 text-[15px] leading-relaxed">{p.texto}</p>
            </li>
          ))}
        </ol>
        <p className="mt-12 max-w-3xl text-lg leading-relaxed">
          <strong>Garantías por escrito:</strong> 25 años de producción en los paneles, 10 años en el inversor
          y 5 años en la instalación, incluidas las filtraciones en la losa.
        </p>
      </div>
    </section>
  );
}

const PREGUNTAS = [
  {
    p: "¿Funcionan con el calor de Hermosillo?",
    r: "Sí, aunque un panel genera algo menos arriba de 25 °C. Ese descuento ya está en el cálculo: usamos lo que generan aquí en verano, no lo que dice la ficha del fabricante.",
  },
  {
    p: "¿Y en julio, cuando se nubla?",
    r: "En la temporada de lluvias generan menos, pero en primavera generan de más. Con la medición neta, lo que sobra en marzo y abril se queda como saldo con CFE y se usa en el verano.",
  },
  {
    p: "¿Tengo luz si se va la de CFE?",
    r: "No. Por seguridad de quienes trabajan en la red, un sistema conectado a CFE se apaga cuando se va la luz. Si quieres respaldo, se le agregan baterías; lo cotizamos aparte.",
  },
  {
    p: "¿Qué hago con el polvo?",
    r: "Una manguera cada dos o tres meses, temprano en la mañana. Las dos primeras limpiezas del primer año las hacemos nosotros, para enseñarte cómo.",
  },
  {
    p: "¿Aguantan el granizo y el viento?",
    r: "Los paneles están certificados para granizo de 25 mm y la estructura para vientos de 180 km/h, más de lo que ha registrado Hermosillo.",
  },
  {
    p: "¿Y si me cambio de casa?",
    r: "Se desmontan y se instalan en la nueva, o se quedan y suben el valor de la casa: quien la compre no va a pagar luz.",
  },
  {
    p: "¿Necesito un permiso?",
    r: "Para una casa no hace falta permiso de la CRE. Solo el contrato de interconexión con CFE, que tramitamos nosotros.",
  },
];

export function Preguntas() {
  return (
    <section id="preguntas" aria-labelledby="preguntas-t" className="scroll-mt-4 bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_1.6fr] lg:py-24">
        <div>
          <h2 id="preguntas-t" className="font-letrero text-4xl leading-none font-bold sm:text-5xl">
            Lo que nos preguntan
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-tinta-suave">
            ¿Tienes otra duda?{" "}
            <a
              href={enlaceWhatsApp("Hola, tengo una pregunta sobre los paneles solares: ")}
              target="_blank"
              rel="noopener"
              className="font-semibold text-tinta underline decoration-2 underline-offset-4"
            >
              Escríbenos por WhatsApp
            </a>
            .
          </p>
        </div>
        <div className="border-t-2 border-tinta">
          {PREGUNTAS.map((q) => (
            <details key={q.p} className="group border-b border-caliche-oscuro">
              <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 py-3 text-lg font-bold">
                {q.p}
                <span
                  aria-hidden
                  className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-tinta text-xl leading-none transition-transform group-open:rotate-45 motion-reduce:transition-none"
                >
                  +
                </span>
              </summary>
              <p className="max-w-[62ch] pb-5 text-[17px] leading-relaxed text-tinta-suave">{q.r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Pie() {
  return (
    <footer className="bg-caliche">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 text-[15px] sm:grid-cols-2 sm:px-8">
        <div>
          <p className="flex items-center gap-2 font-letrero text-2xl font-black">
            <Logo className="size-7" fondo="var(--color-caliche)" /> {negocio.nombre}
          </p>
          <p className="mt-3 leading-relaxed text-tinta-suave">
            {negocio.direccion}
            <br />
            {negocio.horario}
            <br />
            Tel. {negocio.telefono}
          </p>
        </div>
        <p className="leading-relaxed text-tinta-suave sm:text-right">
          Sitio de muestra: {negocio.nombre} es una empresa ficticia, igual que sus instalaciones y recibos.
          Lo hizo{" "}
          <a
            href="https://github.com/filibertosanudo"
            className="font-semibold text-tinta underline underline-offset-4"
          >
            Filiberto Sañudo
          </a>{" "}
          para enseñar lo que se le puede construir a un instalador solar.{" "}
          <a href={negocio.codigoFuente} className="font-semibold text-tinta underline underline-offset-4">
            Ver el código
          </a>{" "}
          o{" "}
          <Link href="/panel" className="font-semibold text-tinta underline underline-offset-4">
            entrar al panel del instalador
          </Link>
          .
        </p>
      </div>
    </footer>
  );
}
