// Versiones livianas (webp) de /public/skins, generadas en /public/paseandoporets2/skins.
export const COLECCIONES = [
  { key: "marcopolo-newg7", name: "Marcopolo New G7", count: 78 },
  { key: "marcopolo-g8", name: "Marcopolo G8", count: 42 },
  { key: "modasa", name: "Modasa", count: 9 },
  { key: "starbus3", name: "Starbus 3", count: 9 },
  { key: "busscarnb1", name: "Busscar NB1", count: 6 },
  { key: "marcopolo-g7", name: "Marcopolo G7", count: 6 },
  { key: "niccoloisidro", name: "Niccolo Isidro", count: 6 },
];

export type Coleccion = (typeof COLECCIONES)[number];

export const skinSrc = (key: string, n: number, size: "thumb" | "full" = "thumb") =>
  `/paseandoporets2/skins/${size}/skin-${key}-${String(n).padStart(2, "0")}.webp`;

// Selección fija y variada (sin Math.random para no romper la hidratación).
export const DESTACADAS = COLECCIONES.flatMap((c) =>
  Array.from({ length: Math.min(c.count, 6) }, (_, i) => ({
    src: skinSrc(c.key, 1 + Math.floor((i * c.count) / 6)),
    alt: `${c.name} #${1 + Math.floor((i * c.count) / 6)}`,
  }))
);
