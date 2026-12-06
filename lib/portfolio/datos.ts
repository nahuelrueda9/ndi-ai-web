/*
 * Todo el contenido de la portada de ndiweb.com vive acá.
 * Para cambiar un texto, un precio o agregar un proyecto, se edita este archivo
 * sin tocar el diseño de los componentes.
 */

export const CONTACTO = {
  whatsapp: "5493886575664",
  whatsappVisible: "+54 9 388 657-5664",
  correo: "soporte@ndiweb.com",
  instagram: "https://www.instagram.com/ndiweb/",
  instagramUsuario: "@ndiweb",
};

export function linkWhatsApp(mensaje = "¡Hola Nahuel! Me gustaría consultar por un proyecto.") {
  return `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(mensaje)}`;
}

export type Proyecto = {
  slug: string;
  nombre: string;
  rubro: string;
  servicio: string;
  descripcion: string;
  portada: string;
  imagenes: string[];
  /** Marcarlo en true si fue un trabajo de la facultad. */
  academico: boolean;
  /** Link externo opcional (por ejemplo, la web en producción). */
  link?: string;
};

/* Proyectos grandes, en el orden en que aparecen. */
export const PROYECTOS: Proyecto[] = [
  {
    slug: "santa-cornelia",
    nombre: "Santa Cornelia",
    rubro: "Agro",
    servicio: "Identidad visual",
    descripcion: "Marca, aplicaciones y merchandising para un establecimiento rural.",
    portada: "/portfolio/imagen1.jpg",
    imagenes: ["/portfolio/imagen1.jpg", "/portfolio/imagen2.jpg"],
    academico: false,
  },
  {
    slug: "glam-nails",
    nombre: "Glam Nails",
    rubro: "Estética",
    servicio: "Branding",
    descripcion: "Identidad, packaging y piezas para un estudio de uñas.",
    portada: "/portfolio/imagen3.jpg",
    imagenes: ["/portfolio/imagen3.jpg", "/portfolio/imagen4.jpg"],
    academico: false,
  },
  {
    slug: "metalurgica-rueda",
    nombre: "Metalúrgica Rueda",
    rubro: "Industria",
    servicio: "Identidad visual",
    descripcion: "Marca y aplicaciones para un taller metalúrgico.",
    portada: "/portfolio/imagen5.jpg",
    imagenes: ["/portfolio/imagen5.jpg", "/portfolio/imagen6.jpg"],
    academico: false,
  },
  {
    slug: "fundacion-el-rescate",
    nombre: "Fundación El Rescate",
    rubro: "ONG",
    servicio: "Identidad visual",
    descripcion: "Marca, indumentaria y piezas gráficas para una fundación.",
    portada: "/portfolio/imagen7.jpg",
    imagenes: ["/portfolio/imagen7.jpg", "/portfolio/imagen8.jpg"],
    academico: false,
  },
  /* EDDU Barber: volver a agregar cuando haya una captura real de eddubarber.com
   * {
   *   slug: "eddu-barber",
   *   nombre: "EDDU Barber Studio",
   *   rubro: "Barbería",
   *   servicio: "Web con turnos online",
   *   descripcion: "Sitio propio con reserva de turnos las 24 horas y panel para el dueño.",
   *   portada: "/portfolio/imagen19.png",
   *   imagenes: ["/portfolio/imagen19.png"],
   *   academico: false,
   *   link: "https://eddubarber.com",
   * },
   */
];

/* Trabajos más chicos: tira horizontal debajo de los proyectos. */
export const OTROS_TRABAJOS = [
  { titulo: "Editorial corporativo", imagen: "/portfolio/imagen10.jpg", academico: false },
  { titulo: "Diario Pregón", imagen: "/portfolio/imagen12.jpg", academico: false },
  { titulo: "Etiquetas de vino", imagen: "/portfolio/imagen13.jpg", academico: false },
  { titulo: "Lata energizante", imagen: "/portfolio/imagen14.jpg", academico: false },
  { titulo: "Tríptico turístico", imagen: "/portfolio/imagen15.jpg", academico: false },
  { titulo: "Revista de autos", imagen: "/portfolio/imagen16.jpg", academico: false },
];

/* Imágenes de la espiral 3D de la portada (verticales 900×1200, en public/portfolio/espiral).
 * Están intercaladas para que no queden dos del mismo proyecto juntas. */
export const ESPIRAL = [
  "/portfolio/espiral/1eddu.webp",
  "/portfolio/espiral/5glamnails.webp",
  "/portfolio/espiral/8metalurgica.webp",
  "/portfolio/espiral/13gris.webp",
  "/portfolio/espiral/16lata.webp",
  "/portfolio/espiral/3santacornelia.webp",
  "/portfolio/espiral/10fundacion.webp",
  "/portfolio/espiral/18vino.webp",
  "/portfolio/espiral/20diario.webp",
  "/portfolio/espiral/22trifolio.webp",
  "/portfolio/espiral/2eddu.webp",
  "/portfolio/espiral/6glamnails.webp",
  "/portfolio/espiral/14gris.webp",
  "/portfolio/espiral/9metalurgica.webp",
  "/portfolio/espiral/4santacornelia.webp",
  "/portfolio/espiral/11fundacion.webp",
  "/portfolio/espiral/17lata.webp",
  "/portfolio/espiral/7glamnails.webp",
  "/portfolio/espiral/15gris.webp",
  "/portfolio/espiral/19vino.webp",
  "/portfolio/espiral/12fundacion.webp",
  "/portfolio/espiral/21diario.webp",
  "/portfolio/espiral/23trifolio.webp",
];

/* Frases del centro de la espiral. Sale cada frase entera, en dos líneas.
 * "|" corta la línea y lo que va entre *asteriscos* sale en cursiva.
 * Las tarjetas que giran por delante pasan por encima del texto. */
export const FRASES_ESPIRAL = [
  "SU *visión*, | MI EXPERIENCIA.",
  "TU NEGOCIO *merece* | QUE LO MIREN.",
  "EMPEZASTE CON UNA *idea*. | HAGAMOS QUE SE VEA.",
  "DISEÑO | *con alma*.",
  "LO QUE CONSTRUISTE *con esfuerzo* | MERECE VERSE BIEN.",
  "UNA MARCA *que se siente* | TUYA.",
  "MENOS RUIDO. | MÁS *vos*.",
];

/* Texto grande de "Acerca de" y las etiquetas que flotan encima. */
export const ACERCA = {
  texto: "NDI es el lugar donde tu negocio consigue una marca, redes y una web que hablan el mismo idioma.",
  etiquetas: ["Diseño + web", "100% remoto", "Atención 1 a 1"],
};

/* Nombres que pasan en la cinta oscura. */
export const CLIENTES = ["Santa Cornelia", "Glam Nails", "Metalúrgica Rueda", "Fundación El Rescate", "EDDU Barber", "GRIS"];

/* Testimonios: la sección aparece cuando haya al menos 2. */
export const TESTIMONIOS: { texto: string; cliente: string }[] = [];

/* Poner en false para ocultar los "desde $" de los servicios. */
export const MOSTRAR_PRECIOS = false;

export type ColorTarjeta = "oscuro" | "claro" | "azul" | "blanco";

export const SERVICIOS: { titulo: string; detalle: string; desde: string; color: ColorTarjeta }[] = [
  {
    titulo: "Logos y branding",
    detalle: "Creamos la identidad de tu marca: logo, colores y tipografías para que te reconozcan.",
    desde: "$180.000",
    color: "oscuro",
  },
  {
    titulo: "Redes sociales",
    detalle: "Publicaciones e historias pensadas para que tu marca hable todos los días.",
    desde: "$200.000 / mes",
    color: "claro",
  },
  {
    titulo: "Web simple",
    detalle: "Una página con WhatsApp, ubicación, servicios y galería, lista para compartir.",
    desde: "$300.000",
    color: "azul",
  },
  {
    titulo: "Web con sistema",
    detalle: "Turnos, carta con pedidos o catálogo, con un panel para que la actualices vos.",
    desde: "$450.000",
    color: "blanco",
  },
  {
    titulo: "Flyers y editorial",
    detalle: "Flyers, catálogos, folletos y revistas con diseño claro y prolijo.",
    desde: "",
    color: "oscuro",
  },
  {
    titulo: "Packaging",
    detalle: "Etiquetas y envases que destacan en la góndola y cuentan quién sos.",
    desde: "",
    color: "azul",
  },
];

/* Publicaciones de Instagram para mostrar dentro de celulares.
 * La sección se oculta sola si hay menos de 3. */
export const PUBLICACIONES: string[] = [];

/* Mostrar la foto en "Sobre mí". */
export const MOSTRAR_FOTO = true;

export type ModeloWeb = {
  id: string;
  titulo: string;
  categoria: string;
  descripcion: string;
  imagenes: string[];
  caracteristicas: string[];
};

export const MODELOS_WEB: ModeloWeb[] = [
  {
    id: "gastronomia",
    titulo: "Sabores del Norte",
    categoria: "Gastronomía",
    descripcion: "Carta digital con fotos, pedidos directos a WhatsApp y reserva de mesas.",
    imagenes: ["/modelos/modelo-gastro1.png", "/modelos/modelo-gastro2.png", "/modelos/modelo-gastro3.png"],
    caracteristicas: ["Carta con fotos y precios", "Pedidos a WhatsApp"],
  },
  {
    id: "tienda",
    titulo: "Norte Store",
    categoria: "Tiendas",
    descripcion: "Catálogo con talles, colores y stock, y cobros con Mercado Pago.",
    imagenes: ["/modelos/modelo-tienda1.png", "/modelos/modelo-tienda2.png", "/modelos/modelo-tienda3.png"],
    caracteristicas: ["Talles y stock", "Mercado Pago"],
  },
  {
    id: "barberia",
    titulo: "Black Crown Studio",
    categoria: "Barberías y estética",
    descripcion: "Turnos online las 24 horas: el cliente elige servicio y horario.",
    imagenes: ["/modelos/modelo-estetica1.png", "/modelos/modelo-estetica2.png", "/modelos/modelo-estetica3.png"],
    caracteristicas: ["Turnos al instante", "Agenda autogestionable"],
  },
  {
    id: "salud",
    titulo: "Centro Médico",
    categoria: "Consultorios",
    descripcion: "Turnos, especialidades, ubicación en el mapa y contacto directo.",
    imagenes: ["/modelos/modelo-salud1.png", "/modelos/modelo-salud2.png", "/modelos/modelo-salud3.png"],
    caracteristicas: ["Citas y horarios", "Google Maps"],
  },
  {
    id: "hotel",
    titulo: "Hotel & Hospedaje",
    categoria: "Hotelería",
    descripcion: "Galería de habitaciones y consultas de disponibilidad.",
    imagenes: ["/modelos/modelo-hotel1.png", "/modelos/modelo-hotel2.png", "/modelos/modelo-hotel3.png"],
    caracteristicas: ["Galería", "Consultas por WhatsApp"],
  },
];

export const PREGUNTAS = [
  {
    pregunta: "¿Cómo es el proceso de trabajo?",
    respuesta:
      "Hablamos por WhatsApp o videollamada sobre tu idea. Te paso una propuesta visual y trabajamos en rondas de cambios hasta que quede como buscás.",
  },
  {
    pregunta: "¿Trabajás con clientes de otras ciudades?",
    respuesta: "Sí. Trabajo 100% remoto con negocios de toda Argentina.",
  },
  {
    pregunta: "¿En qué formatos entrego los diseños?",
    respuesta:
      "Archivos listos para imprenta o redes (PDF, PNG, JPG y vectoriales SVG o AI). Las webs quedan online y adaptadas a celulares.",
  },
  {
    pregunta: "¿Cómo se paga?",
    respuesta:
      "Transferencia (alias o CVU) o Mercado Pago, con tarjeta o saldo.",
  },
  {
    pregunta: "¿Qué pasa si después necesito cambios en mi web?",
    respuesta:
      "El dominio queda a tu nombre. Si más adelante necesitás un cambio, lo cotizo aparte.",
  },
];
