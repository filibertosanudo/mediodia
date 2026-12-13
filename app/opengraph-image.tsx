import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Mediodía: cuánto ahorrarías con paneles solares en Hermosillo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fuente = (archivo: string) => readFile(join(process.cwd(), "assets/fuentes", archivo));

export default async function Imagen() {
  return new Response(await generar(), { headers: { "Content-Type": contentType } });
}

/** Lo que se ve al compartir el enlace por WhatsApp: la misma pregunta del inicio. */
async function generar() {
  "use cache";
  const [hombros, normal, negrita] = await Promise.all([
    fuente("BigShoulders-800.ttf"),
    fuente("Atkinson-400.ttf"),
    fuente("Atkinson-700.ttf"),
  ]);
  const tinta = "#172033";
  const imagen = new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#ffc629",
        color: tinta,
        padding: "64px 72px",
        fontFamily: "Atkinson",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 620 }}>
        <div style={{ fontFamily: "Hombros", fontSize: 92, lineHeight: 1, display: "flex" }}>
          ¿Cuánto pagaste de luz en julio y agosto?
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 28 }}>
          <span style={{ fontFamily: "Hombros", fontSize: 44 }}>Mediodía</span>
          <span>Paneles solares en Hermosillo</span>
        </div>
      </div>
      <div
        style={{
          marginLeft: "auto",
          alignSelf: "center",
          width: 380,
          display: "flex",
          flexDirection: "column",
          background: "#fff",
          padding: "36px 40px",
          boxShadow: `10px 10px 0 ${tinta}`,
          fontSize: 26,
        }}
      >
        <span>Tu recibo hoy</span>
        <span style={{ fontFamily: "Hombros", fontSize: 96, lineHeight: 1.05 }}>$8,400</span>
        <span style={{ marginTop: 18, borderTop: `3px solid ${tinta}`, paddingTop: 18 }}>Con 16 paneles</span>
        <span style={{ fontFamily: "Hombros", fontSize: 96, lineHeight: 1.05, color: "#1f6b45" }}>$40</span>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Hombros", data: hombros, weight: 800, style: "normal" },
        { name: "Atkinson", data: normal, weight: 400, style: "normal" },
        { name: "Atkinson", data: negrita, weight: 700, style: "normal" },
      ],
    },
  );
  return new Uint8Array(await imagen.arrayBuffer());
}
