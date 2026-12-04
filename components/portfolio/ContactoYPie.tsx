import Image from "next/image";
import Link from "next/link";

import { RevealOnScroll } from "@/components/Ui/RevealOnScroll";
import { CONTACTO, linkWhatsApp } from "@/lib/portfolio/datos";

export function Contacto() {
  return (
    <section id="contacto" className="relative overflow-hidden px-5 py-28 text-center sm:px-8 sm:py-40">
      <div
        aria-hidden
        className="absolute top-1/2 left-1/2 -z-10 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--p-azul)]/20 blur-[120px]"
      />
      <RevealOnScroll>
        <p className="ndi-mono text-[11px] text-[var(--p-suave)]">Contacto</p>
        <h2 className="mx-auto mt-5 max-w-4xl text-5xl leading-[1.02] font-light sm:text-8xl">
          ¿Tenés <em className="font-black">una idea?</em>
        </h2>
        <p className="mx-auto mt-6 max-w-md text-base text-[var(--p-suave)]">
          Contame qué necesitás y te respondo con una propuesta y un presupuesto.
        </p>
        <a
          href={linkWhatsApp()}
          target="_blank"
          rel="noopener noreferrer"
          className="ndi-mono mt-10 inline-flex items-center justify-center rounded-full bg-[var(--p-azul)] px-12 py-4 text-sm text-white shadow-[0_10px_40px_-10px_var(--p-azul)] transition hover:brightness-110"
        >
          Hablemos por WhatsApp
        </a>
        <p className="mt-6 text-sm text-[var(--p-suave)]">
          o escribime a{" "}
          <a href={`mailto:${CONTACTO.correo}`} className="text-[var(--p-texto)] underline-offset-4 hover:underline">
            {CONTACTO.correo}
          </a>
        </p>
      </RevealOnScroll>
    </section>
  );
}

export function Pie() {
  return (
    <footer className="border-t border-[var(--p-linea)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-10 text-sm text-[var(--p-suave)] sm:flex-row sm:items-start sm:justify-between sm:px-8">
        <div className="max-w-xs">
          <div className="flex items-center gap-2.5 text-[var(--p-texto)]">
            <Image src="/logo-ndi.png" alt="NDI" width={22} height={22} className="h-5 w-5 object-contain" />
            <span className="font-bold">
              NDI <span className="font-normal text-[var(--p-suave)]">| Diseño &amp; Web</span>
            </span>
          </div>
          <p className="mt-3 leading-relaxed">Diseño gráfico y páginas web para negocios de toda Argentina.</p>
        </div>

        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          <li>
            <a href={linkWhatsApp()} target="_blank" rel="noopener noreferrer" className="hover:text-white">
              WhatsApp
            </a>
          </li>
          <li>
            <a href={CONTACTO.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-white">
              Instagram
            </a>
          </li>
          <li>
            <a href={`mailto:${CONTACTO.correo}`} className="hover:text-white">
              Correo
            </a>
          </li>
          <li>
            <Link href="/terminos" className="hover:text-white">
              Términos
            </Link>
          </li>
          <li>
            <Link href="/privacidad" className="hover:text-white">
              Privacidad
            </Link>
          </li>
        </ul>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 border-t border-[var(--p-linea)] px-5 py-5 text-xs text-[var(--p-suave)] sm:px-8">
        <p>© {new Date().getFullYear()} NDI | Diseño &amp; Web</p>
        <Link href="/login" className="hover:text-white">
          Acceso clientes
        </Link>
      </div>
    </footer>
  );
}
