// "2026-11-26" -> "26/11/2026". Si no es una fecha ISO la devuelve igual.
export function formatearFechaTurno(fecha: string) {
  const partes = fecha.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return partes ? `${partes[3]}/${partes[2]}/${partes[1]}` : fecha;
}

// Para textos viejos ya guardados: pasa todas las fechas ISO a DD/MM/AAAA
// y agrega "hs" a "a las 20:30" si le falta.
export function textoConFechasLegibles(texto: string) {
  return texto
    .replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, "$3/$2/$1")
    .replace(/a las (\d{2}:\d{2})(?! ?hs)/g, "a las $1 hs");
}
