import Image from "next/image";

import { RevealOnScroll } from "@/components/Ui/RevealOnScroll";
import { OTROS_TRABAJOS, PROYECTOS, type Proyecto } from "@/lib/portfolio/datos";

function EtiquetaAcademica() {
  return (
    <span className="ndi-mono rounded-full border border-white/25 bg-black/40 px-2.5 py-1 text-[9px] text-white/80 backdrop-blur-sm">
      Proyecto académico
    </span>
  );
}

function TarjetaProyecto({ p, indice }: { p: Proyecto; indice: number }) {
  const segunda = p.imagenes.find((img) => img !== p.portada);
  const Contenedor = p.link ? "a" : "div";

  return (
    <Contenedor
      {...(p.link ? { href: p.link, target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group relative block overflow-hidden rounded-2xl bg-[var(--p-superficie)] ring-1 ring-[var(--p-linea)]"
    >
      <div className="relative aspect-[4/5] sm:aspect-[16/9]">
        <Image
          src={p.portada}
          alt={`${p.nombre}: ${p.servicio}`}
          fill
          sizes="(max-width: 1280px) 100vw, 1200px"
          className={`object-cover transition-all duration-700 group-hover:scale-[1.03] ${segunda ? "group-hover:opacity-0" : ""}`}
        />
        {segunda && (
          <Image
            src={segunda}
            alt=""
            aria-hidden
            fill
            sizes="(max-width: 1280px) 100vw, 1200px"
            className="object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-black/45" />
      </div>

      <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5 sm:p-7">
        <span className="ndi-mono text-[10px] text-white/70">
          {String(indice + 1).padStart(2, "0")} · {p.rubro}
        </span>
        {p.academico && <EtiquetaAcademica />}
      </div>

      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-7">
        <div>
          <h3 className="text-3xl font-black italic text-white sm:text-5xl">{p.nombre}</h3>
          <p className="mt-1 max-w-md text-sm text-white/75">{p.descripcion}</p>
        </div>
        <span className="ndi-mono mt-2 text-[10px] text-[var(--p-celeste)] sm:mt-0">
          {p.servicio} {p.link ? "↗" : ""}
        </span>
      </div>
    </Contenedor>
  );
}

export function Proyectos() {
  return (
    <section id="proyectos" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24 sm:px-8 sm:py-32">
      <RevealOnScroll>
        <p className="ndi-mono text-[11px] text-[var(--p-suave)]">Proyectos</p>
        <h2 className="mt-4 max-w-3xl text-4xl leading-[1.05] font-light sm:text-6xl">
          Marcas que ya están <em className="font-black">en la calle.</em>
        </h2>
      </RevealOnScroll>

      <div className="mt-14 space-y-6 sm:space-y-10">
        {PROYECTOS.map((p, i) => (
          <RevealOnScroll key={p.slug}>
            <TarjetaProyecto p={p} indice={i} />
          </RevealOnScroll>
        ))}
      </div>

      {OTROS_TRABAJOS.length > 0 && (
        <RevealOnScroll className="mt-20">
          <div className="flex items-end justify-between">
            <h3 className="text-2xl font-light sm:text-3xl">
              Más <em className="font-black">trabajos</em>
            </h3>
            <span className="ndi-mono text-[10px] text-[var(--p-suave)]">Deslizá →</span>
          </div>
          <div className="-mx-5 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 [scrollbar-width:none]">
            {OTROS_TRABAJOS.map((t) => (
              <figure
                key={t.imagen}
                className="relative w-[78%] shrink-0 snap-start overflow-hidden rounded-xl ring-1 ring-[var(--p-linea)] sm:w-[38%] lg:w-[30%]"
              >
                <div className="relative aspect-[4/3]">
                  <Image src={t.imagen} alt={t.titulo} fill sizes="(max-width: 640px) 80vw, 30vw" className="object-cover" />
                </div>
                <figcaption className="flex items-center justify-between gap-2 bg-[var(--p-superficie)] px-4 py-3 text-sm">
                  <span>{t.titulo}</span>
                  {t.academico && <span className="ndi-mono text-[9px] text-[var(--p-suave)]">Académico</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        </RevealOnScroll>
      )}
    </section>
  );
}
