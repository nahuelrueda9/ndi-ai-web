import type { MetadataRoute } from "next";
import { headers } from "next/headers";

/*
 * Manifest de la app instalable (PWA).
 *
 * iOS solo permite notificaciones push a webs agregadas a la pantalla
 * de inicio que tengan un manifest con display "standalone".
 *
 * Se sirve en /manifest.webmanifest para los dos dominios:
 * - ndiweb.com      -> panel de NDI AI (abre en /empresas)
 * - eddubarber.com  -> página de reservas de Eddu Barber
 *
 * Usa headers() para saber el dominio, así que se genera en cada pedido.
 */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const host = (await headers()).get("host") || "";

  if (host.includes("eddubarber.com")) {
    return {
      id: "/",
      name: "Eddu Barber Studio",
      short_name: "Eddu Barber",
      description: "Reservá tu turno online en Eddu Barber Studio.",
      start_url: "/",
      scope: "/",
      display: "standalone",
      background_color: "#000000",
      theme_color: "#000000",
      lang: "es-AR",
      icons: [
        { src: "/icons/eddu-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
        { src: "/icons/eddu-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
        { src: "/icons/eddu-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    };
  }

  return {
    id: "/empresas",
    name: "NDI AI",
    short_name: "NDI",
    description: "Panel de NDI AI: turnos, reservas y notificaciones de tu negocio.",
    start_url: "/empresas",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    lang: "es-AR",
    icons: [
      { src: "/icons/ndi-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/ndi-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/ndi-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
