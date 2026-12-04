import Image from "next/image";
import Link from "next/link";

import { RevealOnScroll } from "@/components/Ui/RevealOnScroll";
import { CONTACTO, TESTIMONIOS, linkWhatsApp } from "@/lib/portfolio/datos";

const FONDOS_TESTIMONIO = [
  "bg-[var(--n-claro)] text-[var(--n-tinta)]",
  "bg-[var(--n-azul)] text-white",
  "bg-[#7c8db5] text-white",
  "bg-[var(--n-oscuro)] text-[var(--n-claro)]",
];

/* Forma de "nube" de los testimonios. */
const NUBE =
  "path('M150 8c22 0 38 14 46 32 18-10 42-8 56 8s14 40 2 56c16 10 26 30 20 50s-26 32-46 30c-2 22-18 40-40 42s-40-10-48-30c-14 18-38 24-58 14s-28-34-22-54C38 154 20 136 20 114s16-38 36-42c-6-20 2-42 22-52s42-4 54 12c4-16 14-24 18-24z')";

export function Testimonios() {
  if (TESTIMONIOS.length < 2) return null;
  return (
    <section id="testimonios" className="bg-[var(--n-celeste)] px-5 py-24 sm:py-32">
      <h2 className="f-titulo text-center text-5xl font-semibold sm:text-[66px]">Testimonios</h2>
      <div className="mx-auto mt-14 flex max-w-6xl flex-wrap justify-center gap-4">
        {TESTIMONIOS.map((t, i) => (
          <figure
            key={t.cliente}
            className={`flex h-[300px] w-[300px] flex-col justify-center px-12 ${FONDOS_TESTIMONIO[i % FONDOS_TESTIMONIO.length]}`}
            style={{ clipPath: NUBE, rotate: `${i % 2 ? 4 : -4}deg` }}
          >
            <span className="f-titulo text-4xl leading-none font-bold">“</span>
            <blockquote className="f-titulo text-sm tracking-normal">{t.texto}</blockquote>
            <figcaption className="f-titulo mt-3 text-xs tracking-normal">
              <span className="block opacity-70">Cliente</span>
              <span className="font-bold uppercase">{t.cliente}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function Contacto() {
  return (
    <section id="contacto" className="scroll-mt-20 bg-[var(--n-celeste)] px-5 py-24 text-center text-[var(--n-tinta)] sm:py-32">
      <RevealOnScroll>
        <p className="f-titulo text-lg tracking-normal sm:text-2xl">¿Tenés una idea?</p>
        <a
          href={linkWhatsApp()}
          target="_blank"
          rel="noopener noreferrer"
          className="f-titulo mt-4 inline-flex items-center justify-center rounded-full bg-[var(--n-oscuro)] px-10 py-4 text-5xl font-bold tracking-tight text-[var(--n-celeste)] transition hover:bg-[var(--n-azul)] hover:text-white sm:px-16 sm:py-6 sm:text-8xl"
        >
          HABLEMOS
        </a>
        <p className="f-titulo mx-auto mt-6 max-w-sm text-base tracking-normal sm:text-lg">
          Contame qué tenés en mente y lo transformamos juntos.
        </p>
      </RevealOnScroll>
    </section>
  );
}

export function Pie() {
  return (
    <footer className="ndi-ruido bg-[var(--n-oscuro)] text-[var(--n-celeste)]">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 sm:px-10 sm:py-20 lg:grid-cols-[1.4fr_0.6fr_0.6fr]">
        <div>
          <p className="f-titulo text-4xl leading-[1.05] font-semibold sm:text-6xl">
            Una marca piola no se hace sola, se construye.
          </p>
          <a
            href={linkWhatsApp()}
            target="_blank"
            rel="noopener noreferrer"
            className="f-mono mt-8 inline-flex rounded-full bg-[var(--n-celeste)] px-5 py-2 text-xs font-bold tracking-widest text-[var(--n-oscuro)] uppercase transition hover:bg-white"
          >
            Hablemos
          </a>
        </div>

        <div>
          <p className="f-titulo text-sm tracking-normal opacity-60">Menú</p>
          <ul className="f-titulo mt-4 space-y-2 tracking-normal">
            <li><a href="#proyectos" className="hover:text-white">Proyectos</a></li>
            <li><a href="#servicios" className="hover:text-white">Servicios</a></li>
            <li><a href="#webs" className="hover:text-white">Páginas web</a></li>
            <li><a href="#contacto" className="hover:text-white">Contacto</a></li>
          </ul>
        </div>

        <div>
          <p className="f-titulo text-sm tracking-normal opacity-60">Redes</p>
          <ul className="f-titulo mt-4 space-y-2 tracking-normal">
            <li>
              <a href={CONTACTO.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-white">Instagram ↗</a>
            </li>
            <li>
              <a href={linkWhatsApp()} target="_blank" rel="noopener noreferrer" className="hover:text-white">WhatsApp ↗</a>
            </li>
            <li>
              <a href={`mailto:${CONTACTO.correo}`} className="hover:text-white">Correo ↗</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-white/10 px-6 py-6 text-xs sm:px-10">
        <div className="flex items-center gap-2 opacity-80">
          <Image src="/logo-ndi.png" alt="" width={18} height={18} className="h-[18px] w-[18px] object-contain" />
          <span className="f-mono">© {new Date().getFullYear()} NDI | Diseño &amp; Web · Argentina</span>
        </div>
        <div className="f-mono flex gap-5 opacity-80">
          <Link href="/terminos" className="hover:text-white">Términos</Link>
          <Link href="/privacidad" className="hover:text-white">Privacidad</Link>
          <Link href="/login" className="hover:text-white">Acceso clientes</Link>
        </div>
      </div>
    </footer>
  );
}
