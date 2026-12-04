import Image from "next/image";

import { RevealOnScroll } from "@/components/Ui/RevealOnScroll";
import { CONTACTO, PUBLICACIONES } from "@/lib/portfolio/datos";

/* Publicaciones de Instagram dentro de celulares. Se oculta sola si hay menos de 3. */
export function Redes() {
  if (PUBLICACIONES.length < 3) return null;

  return (
    <section id="redes" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24 sm:px-8 sm:py-32">
      <RevealOnScroll>
        <p className="ndi-mono text-[11px] text-[var(--p-suave)]">Redes sociales</p>
        <h2 className="mt-4 max-w-3xl text-4xl leading-[1.05] font-light sm:text-6xl">
          Contenido que <em className="font-black">se detiene a mirar.</em>
        </h2>
      </RevealOnScroll>

      <div className="-mx-5 mt-14 flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-6 sm:-mx-8 sm:px-8 [scrollbar-width:none]">
        {PUBLICACIONES.map((src, i) => (
          <div
            key={src}
            className="w-[62%] shrink-0 snap-center sm:w-[30%] lg:w-[22%]"
            style={{ transform: `translateY(${i % 2 ? 28 : 0}px)` }}
          >
            <div className="rounded-[2.2rem] bg-[#0e0e0f] p-2.5 shadow-2xl ring-1 ring-white/10">
              <div className="relative aspect-[9/19] overflow-hidden rounded-[1.7rem] bg-[var(--p-superficie)]">
                <div className="absolute top-2 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
                <Image src={src} alt={`Publicación ${i + 1}`} fill sizes="(max-width: 640px) 60vw, 22vw" className="object-cover" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <a
        href={CONTACTO.instagram}
        target="_blank"
        rel="noopener noreferrer"
        className="ndi-mono mt-10 inline-flex text-[11px] text-[var(--p-celeste)] hover:underline"
      >
        Ver más en Instagram {CONTACTO.instagramUsuario} ↗
      </a>
    </section>
  );
}
