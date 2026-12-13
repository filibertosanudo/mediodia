import type { Metadata } from "next";
import { Suspense } from "react";
import Seguimiento from "@/components/Seguimiento";

export const metadata: Metadata = {
  title: "Tu instalación",
  robots: { index: false, follow: false },
};

/**
 * El enlace que el instalador le manda al cliente por WhatsApp. En la demo los
 * datos viven en el navegador, así que se abre desde el mismo donde está el
 * panel; con una base de datos sería igual, pero desde cualquier teléfono.
 */
export default function PaginaSeguimiento({ params }: PageProps<"/seguimiento/[id]">) {
  return (
    <Suspense>
      <Contenido params={params} />
    </Suspense>
  );
}

async function Contenido({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Seguimiento id={id} />;
}
