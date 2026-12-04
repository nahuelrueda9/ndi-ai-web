import type { Metadata } from "next";
import { Geist, Geist_Mono, IBM_Plex_Mono, Lato, Space_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";

import { ThemeProvider } from "@/components/theme/ThemeProvider";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

// Tipografías de la portada (las mismas de las publicaciones de Instagram)
const lato = Lato({
  variable: "--font-lato",
  subsets: ["latin"],
  weight: ["300", "400", "700", "900"],
  style: ["normal", "italic"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "NDI | Diseño Gráfico & Web",
  description: "Marcas, diseño publicitario y desarrollo web a medida.",
  metadataBase: new URL("https://ndiweb.com"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "NDI | Diseño Gráfico & Web",
    description:
      "Diseño gráfico y desarrollo de páginas web para emprendimientos, negocios y profesionales. Tu sitio a medida, fácil de usar y listo para vender.",
    url: "https://ndiweb.com",
    siteName: "NDI | Diseño Gráfico & Web",
    locale: "es_AR",
    type: "website",
  },
  // iPhone: permite abrir la web instalada como app (requisito para push en iOS)
  appleWebApp: {
    capable: true,
    title: "NDI AI",
    statusBarStyle: "default",
  },
  icons: {
    apple: "/icons/ndi-apple-180.png",
  },
  twitter: {
    card: "summary_large_image",
    title: "NDI | Diseño Gráfico & Web",
    description:
      "Diseño gráfico y desarrollo de páginas web para emprendimientos, negocios y profesionales. Tu sitio a medida, fácil de usar y listo para vender.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} ${lato.variable} ${plexMono.variable} h-full antialiased`}
    >
      <head>
        {/* Script oficial de Google AdSense para la verificación del sitio */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9883029046902969"
          crossOrigin="anonymous"
        ></script>
      </head>
      <body className="min-h-full">
        <ThemeProvider>
          {children}
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}