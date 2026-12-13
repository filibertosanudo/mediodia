import type { Metadata } from "next";
import Tablero from "@/components/panel/Tablero";

export const metadata: Metadata = { title: "Clientes" };

export default function PaginaClientes() {
  return <Tablero />;
}
