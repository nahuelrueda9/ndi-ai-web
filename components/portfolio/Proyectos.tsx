import Image from "next/image";

import { RevealOnScroll } from "@/components/Ui/RevealOnScroll";
import { OTROS_TRABAJOS, PROYECTOS, linkWhatsApp } from "@/lib/portfolio/datos";

type Tarjeta = { nombre: string; rubro: string; imagen: string; academico: boolean; link?: string };

/* Ancho de cada tarjeta en la grilla de 12 columnas (se repite el patrón). */
/* Filas: 3 + 3 + 4 tarjetas (10 en total). */
const PATRON = ["lg:col-span-3", "lg:col-span-5", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4", "lg:col-span-3", "lg:col-span-3", "lg:col-span-3", "lg:col-span-3"];

export function Proyectos() {
  const tarjetas: Tarjeta[] = [
    ...PROYECTOS.map((p) => ({ nombre: p.nombre, rubro: p.servicio, imagen: p.portada, academico: p.academico, link: p.link })),
    ...OTROS_TRABAJOS.map((t) => ({ nombre: t.titulo, rubro: "Diseño", imagen: t.imagen, academico: t.academico })),
  ];

  return (
    <section id="proyectos" className="ndi-ruido scroll-mt-20 bg-[var(--n-oscuro)] px-4 py-24 text-[var(--n-celeste)] sm:px-8 sm:py-32">
      <RevealOnScroll className="text-center">
        <h2 className="f-titulo text-5xl font-semibold sm:text-[66px]">Proyectos destacados</h2>
        <a
          href={linkWhatsApp("¡Hola Nahuel! Quiero ver más trabajos tuyos.")}
          target="_blank"
          rel="noopener noreferrer"
          className="f-mono mt-6 inline-flex rounded-full bg-[var(--n-celeste)] px-5 py-2 text-xs font-bold tracking-widest text-[var(--n-oscuro)] uppercase transition hover:bg-white"
        >
          Pedime más
        </a>
      </RevealOnScroll>

      <div className="mx-auto mt-14 grid max-w-[1400px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
        {tarjetas.map((t, i) => {
          const Contenedor = t.link ? "a" : "div";
          return (
            <RevealOnScroll key={t.imagen} delay={(i % 4) * 70} className={PATRON[i % PATRON.length]}>
              <Contenedor
                {...(t.link ? { href: t.link, target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group relative block aspect-[4/5] overflow-hidden rounded-xl bg-black/30 sm:aspect-[4/3] lg:aspect-auto lg:h-[320px]"
              >
                <Image
                  src={t.imagen}
                  alt={`${t.nombre}, ${t.rubro}`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 40vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                {t.academico && (
                  <span className="f-mono absolute top-3 right-3 rounded-full bg-black/50 px-2.5 py-1 text-[10px] font-bold text-white uppercase backdrop-blur-sm">
                    Académico
                  </span>
                )}
                <p className="f-titulo absolute bottom-3.5 left-4 text-[15px] tracking-normal text-white">
                  <span className="font-bold uppercase">{t.nombre}</span>
                  <span className="opacity-90"> — {t.rubro}</span>
                </p>
              </Contenedor>
            </RevealOnScroll>
          );
        })}
      </div>
    </section>
  );
}
