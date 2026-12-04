import { RevealOnScroll } from "@/components/Ui/RevealOnScroll";
import { MOSTRAR_PRECIOS, SERVICIOS, linkWhatsApp } from "@/lib/portfolio/datos";

/* Giro máximo del balanceo de cada tarjeta. */
const GIROS = ["-2.5deg", "2deg", "-1.5deg", "2.5deg"];

export function Servicios() {
  return (
    <section id="servicios" className="scroll-mt-16 bg-[#ecebe8] py-24 text-[#1c1c1e] sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <RevealOnScroll>
          <p className="ndi-mono text-[11px] text-[#6b6b70]">Servicios</p>
          <h2 className="mt-4 max-w-3xl text-4xl leading-[1.05] font-light sm:text-6xl">
            Lo que necesitás para <em className="font-black">vender más.</em>
          </h2>
        </RevealOnScroll>

        {/* Cuerda de la que cuelgan las tarjetas */}
        <div className="relative mt-16">
          <div aria-hidden className="absolute inset-x-0 top-0 hidden h-px bg-[#1c1c1e]/30 lg:block" />

          <div className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICIOS.map((s, i) => (
              <div
                key={s.titulo}
                className="ndi-colgada relative pt-12"
                style={{ ["--giro" as string]: GIROS[i % GIROS.length] }}
              >
                {/* Hilo y broche */}
                <span aria-hidden className="absolute top-0 left-1/2 h-12 w-px bg-[#1c1c1e]/35" />
                <span aria-hidden className="absolute top-10 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[var(--p-azul)] shadow" />

                <article className="flex h-full flex-col rounded-xl bg-white p-6 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.35)] ring-1 ring-black/5">
                  <span className="ndi-mono text-[10px] text-[#6b6b70]">0{i + 1}</span>
                  <h3 className="mt-3 text-2xl font-black italic">{s.titulo}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#4a4a4f]">{s.detalle}</p>
                  {MOSTRAR_PRECIOS && (
                    <p className="mt-5 border-t border-black/10 pt-4 text-sm">
                      <span className="text-[#6b6b70]">desde </span>
                      <span className="font-bold text-[var(--p-azul)]">{s.desde}</span>
                    </p>
                  )}
                  <a
                    href={linkWhatsApp(`¡Hola Nahuel! Me interesa el servicio "${s.titulo}".`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ndi-mono mt-4 inline-flex items-center justify-center rounded-full bg-[#1c1c1e] py-2.5 text-[10px] text-white transition hover:bg-[var(--p-azul)]"
                  >
                    Consultar
                  </a>
                </article>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-14 text-center text-sm text-[#4a4a4f]">
          ¿Necesitás algo distinto?{" "}
          <a
            href={linkWhatsApp("¡Hola Nahuel! Quiero pedir un presupuesto a medida.")}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[var(--p-azul)] underline-offset-4 hover:underline"
          >
            Pedí un presupuesto a medida
          </a>
        </p>
      </div>
    </section>
  );
}
