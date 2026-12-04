import { Acerca } from "@/components/portfolio/Acerca";
import { Contacto, Pie, Testimonios } from "@/components/portfolio/ContactoYPie";
import { Espiral } from "@/components/portfolio/Espiral";
import { Menu } from "@/components/portfolio/Menu";
import { ModelosWeb } from "@/components/portfolio/ModelosWeb";
import { Precarga } from "@/components/portfolio/Precarga";
import { Proyectos } from "@/components/portfolio/Proyectos";
import { Servicios } from "@/components/portfolio/Servicios";

/*
 * Portada de ndiweb.com.
 * Los textos, proyectos y servicios se editan en lib/portfolio/datos.ts.
 * El login, los paneles de empresas y las webs de clientes no dependen de este archivo.
 */
export default function HomePage() {
  return (
    <main className="ndi-home min-h-screen overflow-x-clip">
      <Precarga />
      <Menu />
      <Espiral />
      <Acerca />
      <Servicios />
      <Proyectos />
      <ModelosWeb />
      <Testimonios />
      <Contacto />
      <Pie />
    </main>
  );
}
