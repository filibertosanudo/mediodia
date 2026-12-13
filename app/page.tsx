import BarraVisita from "@/components/BarraVisita";
import { ProveedorCalculo } from "@/components/Calculo";
import Inicio from "@/components/Inicio";
import Propuesta from "@/components/Propuesta";
import { Encabezado, Instalaciones, Pie, Preguntas, Proceso } from "@/components/Secciones";
import Techo from "@/components/Techo";
import Visita from "@/components/Visita";

export default function Pagina() {
  return (
    <ProveedorCalculo>
      <Encabezado />
      <main>
        <Inicio />
        <Propuesta />
        <Techo />
        <Instalaciones />
        <Proceso />
        <Preguntas />
        <Visita />
      </main>
      <Pie />
      <BarraVisita />
    </ProveedorCalculo>
  );
}
