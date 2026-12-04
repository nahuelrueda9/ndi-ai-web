import { Contacto, Pie } from "@/components/portfolio/ContactoYPie";
import { HeroCollage } from "@/components/portfolio/HeroCollage";
import { Menu } from "@/components/portfolio/Menu";
import { ModelosWeb } from "@/components/portfolio/ModelosWeb";
import { Proyectos } from "@/components/portfolio/Proyectos";
import { Redes } from "@/components/portfolio/Redes";
import { Servicios } from "@/components/portfolio/Servicios";
import { Preguntas, SobreMi } from "@/components/portfolio/SobreMiYPreguntas";

/*
 * Portada de ndiweb.com.
 * Los textos, proyectos y precios se editan en lib/portfolio/datos.ts.
 * El login, los paneles de empresas y las webs de clientes no dependen de este archivo.
 */
export default function HomePage() {
  return (
    <main className="ndi-portfolio min-h-screen overflow-x-clip">
      <Menu />
      <HeroCollage />
      <Proyectos />
      <Servicios />
      <Redes />
      <ModelosWeb />
      <SobreMi />
      <Preguntas />
      <Contacto />
      <Pie />
    </main>
  );
}
