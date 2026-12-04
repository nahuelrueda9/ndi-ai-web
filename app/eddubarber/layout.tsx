import type { Metadata } from "next";

/*
 * Ajustes para cuando eddubarber.com se agrega a la pantalla de inicio
 * del iPhone: nombre, barra de estado e ícono sin fondo transparente.
 * El resto de la metadata (título, descripción, redes) sigue en page.tsx.
 */
export const metadata: Metadata = {
  appleWebApp: {
    capable: true,
    title: "Eddu Barber",
    statusBarStyle: "black",
  },
  icons: {
    apple: "/icons/eddu-apple-180.png",
  },
};

export default function EdduBarberLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
