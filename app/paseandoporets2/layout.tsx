import "../globals.css";
import "./ets2.css";

export const metadata = {
  title: "Paseando por ETS 2",
  description: "Rutas argentinas en Euro Truck Simulator 2: boletería en vivo, skins y comunidad.",
};

// El <html> y el <body> ya los pone app/layout.tsx; repetirlos acá rompe la hidratación.
export default function PaseandoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
