"use client";

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, CheckCircle2, Users } from "lucide-react";
import { db } from "./firebase";
import { collection, addDoc, serverTimestamp, query, where, getCountFromServer, onSnapshot, orderBy, limit } from "firebase/firestore";
// three.js pesa mucho: el mapa se carga aparte, sin bloquear el resto de la página.
const GloboCeibo = dynamic(() => import("./components/GloboCeibo"), {
  ssr: false,
  loading: () => <div className="grid place-items-center h-full p2-label">Cargando mapa...</div>,
});
import { COORDENADAS } from "./components/ciudades-geo";
import ETS2Collections from "./components/ETS2Collections";
import CookieBanner from "./components/CookieBanner";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Catalogo from "./components/Catalogo";
import { fontVars } from "./fonts";

const SINONIMOS_CIUDADES: Record<string, string> = {
  "baires": "Buenos Aires",
  "bs as": "Buenos Aires",
  "capital federal": "Buenos Aires",
  "caba": "Buenos Aires",
  "cordoba": "Córdoba",
  "parana": "Paraná",
  "mendoza": "Mendoza Capital",
  "neuquen": "Neuquén Capital",
  "jujuy": "San Salvador de Jujuy",
  "salta": "Salta Capital",
  "tucuman": "San Miguel de Tucumán",
  "catamarca": "San Fernando del Valle de Catamarca",
  "salta capital": "Salta Capital",
  "bariloche": "San Carlos de Bariloche",
  "rosario": "Rosario",
  "america": "América",
  "madryn": "Puerto Madryn",
};

const zonasCeibo = {
  "Noroeste Argentino (NOA)": {
    ciudades: [
      "San Salvador de Jujuy", "Palpalá", "Perico", "Pampa Blanca",
      "Salta Capital", "General Güemes", "San José de Metán", "Rosario de la Frontera",
      "San Miguel de Tucumán", "Pozo Hondo", "Termas de Río Hondo", 
      "Santiago del Estero", "La Banda", "Fernández", "Herrera", "Añatuya", 
      "Colonia Dora", "Icaño", "Pinto", "Bandera", "Loreto", "Villa Ojo de Agua", 
      "Villa de María del Río Seco", "San Fernando del Valle de Catamarca", 
      "Chumbicha", "San Martín (Catamarca)", "La Rioja", 
      "Patquía", "Chamical"
    ],
    coords: { x: "42%", y: "15%" }
  },
  "Litoral y Mesopotamia": {
    ciudades: [
      "Puerto Iguazú", "Wanda", "Eldorado", 
      "Jardín América", "San Ignacio", "Santa Ana", "Posadas", "Gobernador Virasoro", 
      "Santo Tomé (Cts.)", "General Alvear (Cts.)", "Paso de los Libres", "Monte Caseros", "Mocoretá", 
      "Chajarí", "Federación", "Concordia", "San Salvador", "Ubajay", "Colón", 
      "San José", "Concepción del Uruguay", "Gualeguaychú", "Villaguay", "Viale", "Paraná",
    ],
    coords: { x: "74%", y: "24%" }
  },
  "Provincia de Santa Fe": {
    ciudades: [
      "Reconquista", "Malabrigo", "Vera", "Margarita", "Gobernador Crespo", 
      "San Justo (S.Fe)", "Nelson", "Tostado", "Ceres (parador)", "Arrufó", "Sunchales", 
      "Rafaela", "Ciudad de Santa Fe", "Santo Tomé (S.Fe)", "Coronda", 
      "San Vicente (S.Fe)", "San Martín de las Escobas", "Cañada Rosquín", 
      "San Genaro", "Totoras", "San Lorenzo (S.Fe)", "Rosario", "Pérez", 
      "Casilda", "Firmat", "Venado Tuerto", "Rufino"
    ],
    coords: { x: "61%", y: "37%" }
  },
  "Provincia de Córdoba": {
    ciudades: [
      "San José de la Dormida", "Quilino", "Dean Funes", "Cruz del Eje", 
      "Serrezuela", "Villa de Soto", "Capilla del Monte", "La Cumbre", 
      "Villa Giardino", "La Falda", "Cosquín", "San Roque", "Villa Carlos Paz", 
      "Alta Gracia", "Villa General Belgrano", "Santa Rosa de Calamuchita", 
      "Embalse", "Almafuerte", "Córdoba", "Malvinas Argentinas", "Río Primero", 
      "Pedro Arroyito", "San Francisco", "Las Varillas", "Villa María", 
      "Río Segundo", "Jesús María", "Villa del Totoral", "General Deheza", 
      "General Cabrera", "Río Cuarto", "Reduccion", "La Carlota", "Arias", 
      "Sampacho", "Vicuña Mackenna", "Laboulaye"
    ],
    coords: { x: "51%", y: "41%" }
  },
  "Cuyo y La Pampa": {
    ciudades: [
      "Mendoza Capital", "San Martín", "La Paz, Mza", "Desaguadero", "San Luis", "Villa Mercedes", "Justo Daract", "Unión", 
      "Nueva Galia", "General Alvear", "Realicó", "General Pico", "Santa Rosa", 
      "Catriló", "Macachín", "General Acha", "Puelches", "Casa de Piedra", 
      "Santa Isabel",
    ],
    coords: { x: "36%", y: "46%" }
  },
  "Buenos Aires (Interior y Costa)": {
    ciudades: [
      "San Nicolás de los Arroyos", "San Pedro (B.A.)", "Baradero", "Zárate", 
      "Campana", "Junín", "Vedia", "General Villegas", 
      "América", "Trenque Lauquen", "Pehuajó", "Carlos Casares", "9 de Julio", 
      "Bragado", "San Andrés de Giles", 
      "Mercedes", "Suipacha", "Chivilcoy", "Chacabuco", "Rivera", "Carhué", 
      "Guaminí", "Laguna Alsina", "Olavarría", "Azul", 
      "Chillar", "Las Flores", "Lobos", 
      "San Miguel del Monte", "General Belgrano", "Ranchos", "Chascomús", 
      "Castelli", "Dolores", "Coronel Vidal", "Ayacucho", "Rauch", "Tandil", 
      "Mar del Plata", "Necochea", "Adolfo Gonzales Chaves", "Tres Arroyos", 
      "Coronel Dorrego", "Bahía Blanca", "Punta Alta", 
      "Médanos", "Mayor Buratovich", "Pedro Luro", "Villalonga", "Stroeder", 
      "Carmen de Patagones"
    ],
    coords: { x: "69%", y: "58%" }
  },
  "Buenos Aires (AMBA)": {
    ciudades: [
      "Tigre", "El Talar", "Pablo Nogués", "Pilar", "Luján", "Moreno", "Merlo", 
      "Morón", "Liniers", "Tapiales", 
      "Lomas de Zamora", "Dellepiane", "Retiro", "Avellaneda", 
      "Quilmes", "Florencio Varela", "La Plata", "Coronel Brandsen", 
      "Aeroparque Jorge Newbery", "Buenos Aires"
    ],
    coords: { x: "72%", y: "47%" }
  },
  "Patagonia": {
    ciudades: [
      "Zapala", "Cutral Có", "Plottier", "Neuquén Capital", "Junín de los Andes", 
      "San Martín de los Andes", "Piedra del Águila", "Choele Choel", 
      "Río Colorado", "General Conesa", "San Antonio Oeste", "Las Grutas", "Sierra Grande", "Puerto Madryn", "Viedma", 
      "Catriel", "Cipolletti", "General Roca", "Villa Regina", 
      "San Carlos de Bariloche"
    ],
    coords: { x: "38%", y: "73%" }
  },
  "Uruguay": {
    ciudades: [
      "Fray Bentos", "Mercedes (UY)"
    ],
    coords: { x: "78%", y: "44%" }
  }
};

const coordenadasMapaPreciso: Record<string, { x: number; y: number }> = {
  "San Salvador de Jujuy": { x: 42, y: 11 }, "Palpalá": { x: 42.5, y: 12 }, "Perico": { x: 43, y: 12.5 }, "Pampa Blanca": { x: 43.5, y: 13 },
  "Salta Capital": { x: 42, y: 16 }, "General Güemes": { x: 43.5, y: 16 }, "San José de Metán": { x: 43.5, y: 19 }, "Rosario de la Frontera": { x: 43.5, y: 20.5 },
  "San Miguel de Tucumán": { x: 44, y: 23 }, "Pozo Hondo": { x: 47, y: 23 }, "Termas de Río Hondo": { x: 45.5, y: 24.5 },
  "Santiago del Estero": { x: 48, y: 26 }, "La Banda": { x: 49, y: 26.5 }, "Fernández": { x: 50.5, y: 28 }, "Herrera": { x: 51.5, y: 29.5 },
  "Añatuya": { x: 53, y: 31 }, "Colonia Dora": { x: 53, y: 32.5 }, "Icaño": { x: 53.5, y: 33.5 }, "Pinto": { x: 54.5, y: 35 }, "Bandera": { x: 56.5, y: 35 },
  "Loreto": { x: 48, y: 29 }, "Villa Ojo de Agua": { x: 49.5, y: 34 }, "Villa de María del Río Seco": { x: 48.5, y: 32 },
  "San Fernando del Valle de Catamarca": { x: 38, y: 27 }, "Chumbicha": { x: 37, y: 29.5 }, "San Martín (Catamarca)": { x: 39, y: 29.5 },
  "La Rioja": { x: 34, y: 32 }, "Patquía": { x: 33, y: 35 }, "Chamical": { x: 36, y: 36 },

  "Puerto Iguazú": { x: 81, y: 10 }, "Wanda": { x: 80, y: 12 }, "Eldorado": { x: 79, y: 14 }, "Jardín América": { x: 78, y: 17 },
  "San Ignacio": { x: 77, y: 18.5 }, "Santa Ana": { x: 77, y: 19.5 }, "Posadas": { x: 76, y: 21 }, "Gobernador Virasoro": { x: 77, y: 24 },
  "Santo Tomé (Cts.)": { x: 78, y: 27 }, "Paso de los Libres": { x: 77, y: 33 }, "Monte Caseros": { x: 76, y: 38 }, "Mocoretá": { x: 75, y: 40 },
  "Chajarí": { x: 74, y: 41.5 }, "Federación": { x: 74, y: 43 }, "Concordia": { x: 73, y: 45.5 }, "San Salvador": { x: 71, y: 46.5 },
  "Ubajay": { x: 72.5, y: 48 }, "Colón": { x: 72.5, y: 50 }, "San José": { x: 71.5, y: 51 }, "Concepción del Uruguay": { x: 71.5, y: 53 },
  "Villaguay": { x: 67, y: 47.5 }, "Viale": { x: 62.5, y: 49 }, "Paraná": { x: 61, y: 49.5 }, "Gualeguaychú": { x: 72, y: 51.5 }, "General Alvear (Cts.)": { x: 76.5, y: 44.5 },

  "Reconquista": { x: 61, y: 29 }, "Malabrigo": { x: 60, y: 30.5 }, "Vera": { x: 59, y: 32 }, "Margarita": { x: 59, y: 33.5 },
  "Gobernador Crespo": { x: 59, y: 36 }, "San Justo (S.Fe)": { x: 59, y: 39 }, "Nelson": { x: 59.5, y: 42 }, "Tostado": { x: 52, y: 27 },
  "Ceres (parador)": { x: 53.5, y: 31 }, "Arrufó": { x: 55, y: 32.5 }, "Sunchales": { x: 56.5, y: 37 }, "Rafaela": { x: 56.5, y: 40 },
  "Ciudad de Santa Fe": { x: 62.5, y: 49.5 }, "Santo Tomé (S.Fe)": { x: 62.5, y: 51 }, "Coronda": { x: 62.5, y: 53.5 },
  "San Vicente (S.Fe)": { x: 57.5, y: 44 }, "San Martín de las Escobas": { x: 57.5, y: 45.5 }, "Cañada Rosquín": { x: 57.5, y: 47 },
  "San Genaro": { x: 59, y: 49 }, "Totoras": { x: 59, y: 51 }, "San Lorenzo (S.Fe)": { x: 62, y: 53.5 }, "Rosario": { x: 63, y: 55.5 },
  "Pérez": { x: 62, y: 56 }, "Casilda": { x: 60.5, y: 57.5 }, "Firmat": { x: 59.5, y: 59.5 }, "Venado Tuerto": { x: 57, y: 63 }, "Rufino": { x: 53, y: 66 },

  "San José de la Dormida": { x: 47, y: 35 }, "Quilino": { x: 44.5, y: 34 }, "Dean Funes": { x: 44.5, y: 35.5 }, "Cruz del Eje": { x: 42, y: 37.5 },
  "Serrezuela": { x: 39.5, y: 36.5 }, "Villa de Soto": { x: 40.5, y: 38 }, "Capilla del Monte": { x: 43.5, y: 39 }, "La Cumbre": { x: 43.5, y: 40.5 },
  "Villa Giardino": { x: 43.5, y: 42 }, "La Falda": { x: 43.5, y: 43.5 }, "Cosquín": { x: 44.5, y: 45 }, "San Roque": { x: 45.5, y: 46.5 },
  "Villa Carlos Paz": { x: 45, y: 48 }, "Alta Gracia": { x: 45, y: 51 }, "Villa General Belgrano": { x: 45, y: 54 }, "Santa Rosa de Calamuchita": { x: 45, y: 55.5 },
  "Embalse": { x: 46.5, y: 57 }, "Almafuerte": { x: 47.5, y: 57 }, "Córdoba": { x: 47.5, y: 46 }, "Malvinas Argentinas": { x: 49, y: 46 },
  "Río Primero": { x: 51.5, y: 46 }, "Pedro Arroyito": { x: 54, y: 46 }, "San Francisco": { x: 58, y: 46 }, "Las Varillas": { x: 56, y: 50 },
  "Villa María": { x: 52, y: 52 }, "Río Segundo": { x: 49, y: 48 }, "Jesús María": { x: 47, y: 42 }, "Villa del Totoral": { x: 47, y: 39 },
  "General Deheza": { x: 52, y: 55 }, "General Cabrera": { x: 52, y: 56.5 }, "Río Cuarto": { x: 50, y: 60 }, "Reduccion": { x: 52, y: 60 },
  "La Carlota": { x: 54.5, y: 62 }, "Arias": { x: 58.5, y: 63.5 }, "Sampacho": { x: 47, y: 61.5 }, "Vicuña Mackenna": { x: 48, y: 64.5 },
  "Laboulaye": { x: 53.5, y: 67 },

  "Desaguadero": { x: 34, y: 57 }, "San Luis": { x: 38, y: 58 }, "Villa Mercedes": { x: 43.5, y: 60 }, "Justo Daract": { x: 46, y: 61.5 },
  "Unión": { x: 43.5, y: 68.5 }, "Nueva Galia": { x: 44.5, y: 71.5 }, "General Alvear": { x: 34, y: 67.5 }, "Realicó": { x: 49.5, y: 68.5 },
  "General Pico": { x: 51.5, y: 71.5 }, "Santa Rosa": { x: 50.5, y: 79.5 }, "Catriló": { x: 54.5, y: 79.5 }, "Macachín": { x: 52, y: 82.5 },
  "General Acha": { x: 47, y: 84 }, "Puelches": { x: 44.5, y: 88.5 }, "Casa de Piedra": { x: 42, y: 91.5 }, "Santa Isabel": { x: 39, y: 80.5 },
  "La Paz": { x: 35.5, y: 57 }, 
  "San Martín": { x: 36.5, y: 58 }, 
  "Mendoza Capital": { x: 35, y: 58.5 },

  "San Nicolás de los Arroyos": { x: 65, y: 54.5 }, "San Pedro (B.A.)": { x: 66.5, y: 56 }, "Baradero": { x: 67.5, y: 57.5 }, "Zárate": { x: 69, y: 59 },
  "Campana": { x: 70, y: 60.5 }, "Junín": { x: 61, y: 60.5 }, "Vedia": { x: 59, y: 60.5 }, "General Villegas": { x: 54, y: 63.5 },
  "América": { x: 54, y: 66.5 }, "Trenque Lauquen": { x: 55.5, y: 71 }, "Pehuajó": { x: 59.5, y: 70 }, "Carlos Casares": { x: 62, y: 68.5 },
  "9 de Julio": { x: 64.5, y: 68.5 }, "Bragado": { x: 67, y: 67 }, "San Andrés de Giles": { x: 69, y: 63.5 }, "Mercedes": { x: 70, y: 65 },
  "Suipacha": { x: 69, y: 66.5 }, "Chivilcoy": { x: 68, y: 68 }, "Chacabuco": { x: 65.5, y: 65 }, "Rivera": { x: 54, y: 78.5 },
  "Carhué": { x: 56, y: 80 }, "Guaminí": { x: 57.5, y: 81.5 }, "Laguna Alsina": { x: 59, y: 81.5 }, "Olavarría": { x: 67.5, y: 76.5 },
  "Azul": { x: 69.5, y: 78 }, "Chillar": { x: 68.5, y: 80.5 }, "Las Flores": { x: 72.5, y: 74.5 }, "Lobos": { x: 72.5, y: 69 },
  "San Miguel del Monte": { x: 73.5, y: 70.5 }, "General Belgrano": { x: 74.5, y: 73 }, "Ranchos": { x: 75.5, y: 71.5 }, "Chascomús": { x: 77, y: 71.5 },
  "Castelli": { x: 78, y: 74.5 }, "Dolores": { x: 79, y: 76 }, "Coronel Vidal": { x: 80, y: 81.5 }, "Ayacucho": { x: 76.5, y: 80 },
  "Rauch": { x: 74, y: 79 }, "Tandil": { x: 71.5, y: 81.5 }, "Mar del Plata": { x: 80, y: 84.5 }, "Necochea": { x: 74.5, y: 89 },
  "Adolfo Gonzales Chaves": { x: 70, y: 86.5 }, "Tres Arroyos": { x: 69, y: 88 }, "Coronel Dorrego": { x: 65.5, y: 88 }, "Bahía Blanca": { x: 61, y: 89.5 },
  "Punta Alta": { x: 62.5, y: 91 }, "Médanos": { x: 59, y: 91 }, "Mayor Buratovich": { x: 59, y: 92.5 }, "Pedro Luro": { x: 58, y: 94 },
  "Villalonga": { x: 58, y: 96.5 }, "Stroeder": { x: 59, y: 98 }, "Carmen de Patagones": { x: 60, y: 99.5 },

  "Tigre": { x: 70.5, y: 62 }, "El Talar": { x: 70.5, y: 63.5 }, "Pablo Nogués": { x: 71.5, y: 63.5 }, "Pilar": { x: 70.5, y: 65 },
  "Luján": { x: 69.5, y: 65 }, "Moreno": { x: 70.5, y: 66.5 }, "Merlo": { x: 71.5, y: 66.5 }, "Morón": { x: 72.5, y: 65 },
  "Liniers": { x: 73.5, y: 65 }, "Tapiales": { x: 73.5, y: 66.5 }, "Lomas de Zamora": { x: 74.5, y: 66.5 }, "Dellepiane": { x: 74.5, y: 65 },
  "Retiro": { x: 75.5, y: 63.5 }, "Avellaneda": { x: 75.5, y: 65 }, "Quilmes": { x: 76.5, y: 66.5 }, "Florencio Varela": { x: 75.5, y: 68 },
  "La Plata": { x: 77.5, y: 68 }, "Coronel Brandsen": { x: 76.5, y: 69.5 }, "Aeroparque Jorge Newbery": { x: 75.5, y: 62 }, "Buenos Aires": { x: 74.5, y: 63.5 },

  "Zapala": { x: 34, y: 91 }, "Cutral Có": { x: 36, y: 92.5 }, "Plottier": { x: 40, y: 94 }, "Neuquén Capital": { x: 41.5, y: 94.5 }, "Junín de los Andes": { x: 32, y: 96.5 },
  "San Martín de los Andes": { x: 32, y: 98 }, "Piedra del Águila": { x: 38, y: 98 }, "Choele Choel": { x: 51, y: 95 },
  "Río Colorado": { x: 56.5, y: 92.5 }, "General Conesa": { x: 58, y: 98 }, "San Antonio Oeste": { x: 54, y: 99.5 }, "Viedma": { x: 62, y: 99.5 },
  "Catriel": { x: 44, y: 89 }, "Cipolletti": { x: 42, y: 94 }, "General Roca": { x: 45, y: 94 }, "Villa Regina": { x: 47, y: 94 },
  "San Carlos de Bariloche": { x: 31, y: 102 },
  
  "Las Grutas": { x: 53.5, y: 101.5 }, 
  "Sierra Grande": { x: 53, y: 105 }, 
  "Puerto Madryn": { x: 54.5, y: 109 },

  "Fray Bentos": { x: 73.5, y: 55 }, "Mercedes (UY)": { x: 75.5, y: 56.5 },
};

const todasLasCiudades = Object.entries(zonasCeibo)
  .flatMap(([zona, data]) =>
    data.ciudades.map((nombreCiudad, index) => {
      const centroX = Number.parseFloat(data.coords.x);
      const centroY = Number.parseFloat(data.coords.y);
      const desplazamiento = ((index % 5) - 2) * 1.15;
      return {
        n: nombreCiudad,
        zona,
        ...(coordenadasMapaPreciso[nombreCiudad] || {
          x: centroX + desplazamiento,
          y: centroY + ((Math.floor(index / 5) % 5) - 2) * 1.15,
        }),
      };
    })
  );

const listaCiudadesUnicas = Array.from(new Set(todasLasCiudades.map(c => c.n))).sort();

// Zonas de zonasCeibo que cubre cada empresa. "excepto" = ciudades de esas zonas a las que no llega.
const NOA = "Noroeste Argentino (NOA)", LIT = "Litoral y Mesopotamia", SF = "Provincia de Santa Fe", CBA = "Provincia de Córdoba",
  CUYO = "Cuyo y La Pampa", BA = "Buenos Aires (Interior y Costa)", AMBA = "Buenos Aires (AMBA)", PAT = "Patagonia", UY = "Uruguay";
const NORTE_DE_TUCUMAN = ["San Salvador de Jujuy", "Palpalá", "Perico", "Pampa Blanca", "Salta Capital", "General Güemes", "San José de Metán", "Rosario de la Frontera"];
const JUJUY = ["San Salvador de Jujuy", "Palpalá", "Perico", "Pampa Blanca"];
const MISIONES_PASANDO_POSADAS = ["Santa Ana", "San Ignacio", "Jardín América", "Eldorado", "Wanda", "Puerto Iguazú"];
type Empresa = { n: string; zonas: string[]; excepto?: string[]; turismo?: boolean };
const TODAS = [NOA, LIT, SF, CBA, CUYO, BA, AMBA, PAT];
// Para corregir una ruta, cambiá las zonas de esa línea. Las de turismo van a cualquier lado (viajes contratados).
const EMPRESAS: Empresa[] = [
  { n: "20 de Junio", zonas: [NOA, LIT, SF, CBA, AMBA] },
  { n: "Águila Dorada Bis", zonas: [LIT, SF, AMBA], excepto: MISIONES_PASANDO_POSADAS },
  { n: "Albus/Via Tac", zonas: [CUYO, BA, PAT] },
  { n: "Alte Brown", zonas: [BA, AMBA] },
  { n: "Andesmar", zonas: [NOA, SF, CBA, CUYO, BA, AMBA, PAT] },
  { n: "Autotransporte San Juan", zonas: [SF, CBA, CUYO, BA, AMBA] },
  { n: "Balut", zonas: [NOA, SF, CBA, AMBA] },
  { n: "Betel", zonas: [CBA, BA, AMBA] },
  { n: "Buses Lep", zonas: [SF, CBA] },
  { n: "Capital del Monte", zonas: [SF, CBA, AMBA] },
  { n: "Cata Internacional", zonas: [NOA, CUYO, BA, AMBA], excepto: JUJUY },
  { n: "Ceferino", zonas: [BA, AMBA, PAT] },
  { n: "Condor Estrella", zonas: [CUYO, BA, AMBA, PAT] },
  { n: "Coop La Unión Stgo del Estero", zonas: [NOA, SF, CBA, AMBA] },
  { n: "Costera Criolla", zonas: [BA, AMBA] },
  { n: "Crucero del Norte", zonas: [LIT, SF, CBA, AMBA] },
  { n: "Del Sur y Media Agua", zonas: [CUYO] },
  { n: "Dinamar", zonas: [BA, AMBA] },
  { n: "Don Otto/Via Tac", zonas: [SF, CBA, BA, AMBA, PAT] },
  { n: "Dumas Cat", zonas: [CUYO] },
  { n: "El Águila", zonas: [AMBA, BA, SF] },
  { n: "El Cometa", zonas: [SF, AMBA] },
  { n: "El Norte / Norte Bis", zonas: [LIT, SF] },
  { n: "El Práctico", zonas: [NOA, SF, CBA, AMBA] },
  { n: "El Pulqui", zonas: [LIT, SF, CBA] },
  { n: "El Rosarino/Via Tac", zonas: [SF, CBA, AMBA] },
  { n: "El Santiagueño", zonas: [NOA, SF, CBA, AMBA] },
  { n: "El Turista", zonas: [CBA, AMBA] },
  { n: "Encon", zonas: [CBA, LIT, SF, BA, UY] },
  { n: "ERSA", zonas: [LIT, SF, CBA] },
  { n: "Etar", zonas: [SF] },
  { n: "Expreso del Oeste", zonas: [BA, AMBA] },
  { n: "Flecha Bus", zonas: TODAS },
  { n: "Fono Bus", zonas: [SF, CBA, AMBA] },
  { n: "Fredes", zonas: [BA, AMBA, PAT] },
  { n: "La Unión, Mendoza", zonas: [SF, CBA, CUYO] },
  { n: "La Veloz del Norte", zonas: [NOA, SF, CBA, AMBA] },
  { n: "Las Grutas", zonas: [BA, AMBA, PAT] },
  { n: "M. Horianski", zonas: [LIT] },
  { n: "Mar Chiquita", zonas: [BA, AMBA] },
  { n: "Micro", zonas: [SF] },
  { n: "Nuevo Expreso", zonas: [LIT, AMBA] },
  { n: "Platabus", zonas: [NOA, SF, CBA, CUYO, BA, AMBA], excepto: NORTE_DE_TUCUMAN },
  { n: "Plusmar", zonas: [LIT, SF, CBA, BA, AMBA] },
  { n: "Rapido Tata", zonas: [NOA] },
  { n: "Río Uruguay", zonas: [LIT, SF, CBA, AMBA] },
  { n: "Rutatlantica", zonas: [BA, AMBA] },
  { n: "San José", zonas: [LIT, SF, AMBA] },
  { n: "San Juan Mar del Plata", zonas: [CUYO, BA, AMBA] },
  { n: "Sierras Cordobesas", zonas: [SF, CBA, AMBA] },
  { n: "Sierras de Córdoba", zonas: [SF, CBA, BA, AMBA] },
  { n: "Silvia", zonas: [SF, AMBA] },
  { n: "Singer", zonas: [LIT, SF, CBA, AMBA] },
  { n: "Socasa", zonas: [NOA, CBA] }, // Córdoba, La Rioja, Catamarca
  { n: "Sol Bus", zonas: [BA, AMBA] },
  { n: "Tata Rapido", zonas: [NOA] },
  { n: "Tigre Iguazú/Via Tac", zonas: [LIT, AMBA] },
  { n: "Tony Tur", zonas: [BA, AMBA] },
  { n: "Urquiza", zonas: [SF, CBA, BA, AMBA] },
  { n: "Via Bariloche", zonas: [CUYO, BA, AMBA, PAT] },
  { n: "Via Tac", zonas: [SF, CBA, CUYO, AMBA, PAT] },
  { n: "Vosa", zonas: [LIT, SF, AMBA] },
  { n: "Zenit", zonas: [SF, CBA, AMBA] },
  ...["Cita S.R.L", "Coop Tal", "Costa Viajes", "El Rayo", "Galvense", "Gatti", "Giovanelli Tours", "Gonzal Bus", "Ilusiones",
    "Itinerarios", "Katyana", "Laguna Paiva", "Lauti", "Ludimar", "Nexo", "Nueva Asenjo", "Pedraza", "Ray Bus", "RolsoBus",
    "San Carlos", "Serrano", "Shalom", "Surcante", "TAS"].map(n => ({ n, zonas: [], turismo: true })),
];

const zonaDe = (ciudad: string) => todasLasCiudades.find(c => c.n === ciudad)?.zona;
const llegaA = (e: Empresa, ciudad: string) => {
  const zona = zonaDe(ciudad);
  return !zona || (e.zonas.includes(zona) && !e.excepto?.includes(ciudad));
};

// Se muestran todas; las que unen origen y destino van primero y marcadas.
const REGULARES = EMPRESAS.filter(e => !e.turismo);
const TURISMO = EMPRESAS.filter(e => e.turismo).map(e => e.n);
const hacenLaRuta = (origen: string, destino: string) =>
  new Set(REGULARES.filter(e => llegaA(e, origen) && llegaA(e, destino)).map(e => e.n));

// Sigla y color de la insignia de cada empresa (siempre el mismo color para la misma empresa).
const siglaEmpresa = (n: string) =>
  n.split(/[\s/,.-]+/).filter(w => w.length > 2 || /\d/.test(w)).slice(0, 2).map(w => w[0]).join("").toUpperCase() || n[0].toUpperCase();
const COLORES_EMPRESA = [["#12263a", "#cfe3f4"], ["#75aadb", "#12263a"], ["#f2b33d", "#12263a"], ["#c0392b", "#fff"], ["#2e8b57", "#fff"], ["#6c4fa3", "#fff"], ["#d9822b", "#fff"], ["#1f6f8b", "#fff"]];
const colorEmpresa = (n: string) => COLORES_EMPRESA[[...n].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % COLORES_EMPRESA.length];

function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); io.disconnect(); }
    }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <div ref={ref} className={`p2-reveal ${visible ? "is-in" : ""} ${className}`}>{children}</div>;
}

const normalizar = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

const buscarCiudad = (texto: string): string => {
  const limpio = normalizar(texto);
  return SINONIMOS_CIUDADES[limpio] || listaCiudadesUnicas.find(c => normalizar(c) === limpio) || "";
};

// Miniaturas de YouTube: "mq" (320px) para la lista, "maxres" para el destacado.
const ytThumb = (url: string, q: "mq" | "hq" | "maxres") => url.replace(/\/(maxres|sd|hq|mq)?default\.jpg/, `/${q}default.jpg`);

export default function Page() {

  const [isSubscriber, setIsSubscriber] = useState(false);
  const [verificando, setVerificando] = useState(false);

  const [origen, setOrigen] = useState("");
  const [destino, setDestino] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [buscaEmpresa, setBuscaEmpresa] = useState("");
  const [tabEmpresa, setTabEmpresa] = useState<"regular" | "turismo">("regular");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [boletoConfirmado, setBoletoConfirmado] = useState<number | null>(null);

  const [modoSeleccionMapa, setModoSeleccionMapa] = useState<"origen" | "destino">("origen");

  const [viajesEnVivo, setViajesEnVivo] = useState<Array<{ id: string; origen: string; destino: string; empresa: string; usuario: string; estado?: string }>>([]);
  const [rankingEmpresas, setRankingEmpresas] = useState<Array<[string, number]>>([]);


  const mapApiRef = useRef<any>(null);

  const enfocarCiudadEnMapa = (nombreCiudad: string) => {
    const coords = COORDENADAS[nombreCiudad];
    if (coords && mapApiRef.current?.ir) {
      mapApiRef.current.ir(coords[0], coords[1], 2.2);
    }
  };

  useEffect(() => {
    try {
      const q = query(
        collection(db, "viajes_ceibo"), 
        orderBy("fechaCreacion", "asc"), 
        limit(50) 
      );
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const docs: any[] = [];
        const conteoEmpresas: Record<string, number> = {};

        snapshot.forEach((doc) => {
          const data = doc.data();
          docs.push({ id: doc.id, ...data });
          if (data.empresa) {
            const empCruda = data.empresa.trim();
            conteoEmpresas[empCruda] = (conteoEmpresas[empCruda] || 0) + 1;
          }
        });

        setViajesEnVivo(docs);
        const sortedRanking = Object.entries(conteoEmpresas).sort((a, b) => b[1] - a[1]);
        setRankingEmpresas(sortedRanking);
      });
      return () => unsubscribe();
    } catch (error) {
      console.error("Error al cargar los viajes:", error);
    }
  }, []);
  
  const [videosYoutube, setVideosYoutube] = useState<Array<{ titulo: string; link: string; miniatura: string }>>([
        {
      titulo: "VIEDMA - PUERTO MADRYN, BIENVENIDO CHUBUT AL MAPA!🚌🗺️ LO NUEVO DEL MAPA CEIBO🚍#ets2 1.62",
      link: "https://www.youtube.com/watch?v=C5rQghRJn_g",
      miniatura: "https://img.youtube.com/vi/C5rQghRJn_g/maxresdefault.jpg"
    },
    {
      titulo: "CONCORDIA - POSADAS CON EL LECHERO DE VIA! 🚌 ENTRANDO A TODOS LADOS EN MAPA CEIBO🚍",
      link: "https://www.youtube.com/watch?v=dTHK7O7QrQU",
      miniatura: "https://img.youtube.com/vi/dTHK7O7QrQU/maxresdefault.jpg"
    },
    {
      titulo: "BUENOS AIRES - SAN LUIS CON CATA! 🚌POR EL TALAR Y PILAR, DRIFTEANDO POR EL MAPA CEIBO + LA LLUVIA🚍⛈️",
      link: "https://www.youtube.com/watch?v=SVBar1-ijvU",
      miniatura: "https://img.youtube.com/vi/SVBar1-ijvU/maxresdefault.jpg"
    },
    {
      titulo: "LINIERS - 9 DE JULIO CON EL CHEVA! 🚌 POR PROVINCIA DE BUENOS AIRES MANEJANDO POR EL MAPA CEIBO👌🚍",
      link: "https://www.youtube.com/watch?v=fMIqO1e1GN0",
      miniatura: "https://img.youtube.com/vi/fMIqO1e1GN0/maxresdefault.jpg"
    },
    {  
      titulo: "CHOELE CHOEL - SAN ANTONIO OESTE CON LAS GRUTAS! 🚌 POR RÍO NEGRO Y PROBANDO LO NUEVO DEL CEIBO👌🚍",
      link: "https://www.youtube.com/watch?v=Creo86dMw2E",
      miniatura: "https://img.youtube.com/vi/Creo86dMw2E/maxresdefault.jpg"
    },
    { 
      titulo: "¡VIEDMA - BAHÍA BLANCA CON PLUSMAR! 🚌 VOLVIENDO DE A POCO Y PROBANDO LO NUEVO DEL CEIBO👌🚍",
      link: "https://www.youtube.com/watch?v=JtfHTFV3qIY",
      miniatura: "https://img.youtube.com/vi/JtfHTFV3qIY/maxresdefault.jpg" 
    }, 
  ]);

  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);

  useEffect(() => {
    async function fetchVideos() {
      try {
        const res = await fetch('/api/youtube');
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          const soloLargos = data.filter((v: any) => {
            const titulo = (v.titulo || "").toLowerCase();
            return !titulo.includes("#shorts") && !titulo.includes("#short") && !titulo.includes("shorts");
          }).slice(0, 5);
          // La API trae pocos: se completan con los de la lista fija (sin repetir) para llenar la fila.
          if (soloLargos.length > 0) setVideosYoutube((prev) => [...soloLargos, ...prev.filter((p) => !soloLargos.some((v: { link: string }) => v.link === p.link))].slice(0, 8));
        }
      } catch (error) { console.error("Error al obtener videos:", error); }
    }
    fetchVideos();
  }, []);

  useEffect(() => {
    if (videosYoutube.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentVideoIndex((prev) => (prev + 1) % videosYoutube.length);
    }, 10000);
    return () => clearInterval(interval);
  }, [videosYoutube.length]);

  const videoActual = videosYoutube[currentVideoIndex] || videosYoutube[0];
  const rutaLista = listaCiudadesUnicas.includes(origen) && listaCiudadesUnicas.includes(destino);
  const deLaRuta = rutaLista ? hacenLaRuta(origen, destino) : new Set<string>();
  const coincide = (n: string) => normalizar(n).includes(normalizar(buscaEmpresa));
  const regularesVisibles = REGULARES.map(e => e.n).filter(coincide);
  const gruposEmpresa: Array<[string, string[]]> = tabEmpresa === "turismo"
    ? [["", TURISMO.filter(coincide)]]
    : rutaLista
      ? [["Hacen este viaje", regularesVisibles.filter(n => deLaRuta.has(n))], ["Otras empresas", [...regularesVisibles.filter(n => !deLaRuta.has(n)), "Elijo Yo"].filter(coincide)]]
      : [["", [...regularesVisibles, "Elijo Yo"].filter(coincide)]];
  const cuentaRegular = regularesVisibles.length + (coincide("Elijo Yo") ? 1 : 0);
  const cuentaTurismo = TURISMO.filter(coincide).length;
  const empresaOk = empresa;

  const handleVerificarSuscripcion = () => {
    setVerificando(true);
    window.open("https://www.youtube.com/@paseandoporets2?sub_confirmation=1", "_blank");
    setTimeout(() => {
      setIsSubscriber(true);
      setVerificando(false);
    }, 2000);
  };

  const ejecutarGuardadoPasaje = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const viajesRef = collection(db, "viajes_ceibo");
      const q = query(viajesRef, where("estado", "==", "pendiente"));
      const snapshot = await getCountFromServer(q);
      const puestoEnFila = snapshot.data().count + 1;

      await addDoc(viajesRef, {
        origen, destino, empresa, estado: "pendiente", usuario: "Suscripto Canal", fechaCreacion: serverTimestamp(),
      });
      setBoletoConfirmado(puestoEnFila);
    } catch (error) {
      alert("Hubo un error al emitir el pasaje.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const iconos = {
    youtube: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
    instagram: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z",
    tiktok: "M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z",
    facebook: "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
  };
  const redes = [
    { href: "https://www.youtube.com/@paseandoporets2", label: "YouTube", d: iconos.youtube },
    { href: "https://instagram.com/paseandoporets2", label: "Instagram", d: iconos.instagram },
    { href: "https://tiktok.com/@paseandoporets2", label: "TikTok", d: iconos.tiktok },
    { href: "https://www.facebook.com/paseandoporets2", label: "Facebook", d: iconos.facebook },
  ];

  // En Firebase: "pendiente" = en fila; "hecho"/"realizado"/"completado" = hecho; cualquier otro valor (ej. "cancelado") = no se hará.
  const estadoDe = (v: { estado?: string }) => (v.estado || "pendiente").trim().toLowerCase();
  const pendientes = viajesEnVivo.filter(v => estadoDe(v) === "pendiente");
  const hechos = viajesEnVivo.filter(v => ["hecho", "realizado", "completado"].includes(estadoDe(v)));
  const noSeHaran = viajesEnVivo.filter(v => !pendientes.includes(v) && !hechos.includes(v));

  return (
    <div className={`p2 ${fontVars}`}>
      <Nav />
      <Hero />

      {/* ACERCA DEL CANAL */}
      <section className="p2-sec p2-light p2-about" id="canal">
        <p className="p2-label" style={{ margin: "0 0 48px" }}>Acerca del canal</p>
        <Reveal>
          <p className="p2-about__text">Rutas argentinas, colectivos de larga distancia y una comunidad que elige el próximo viaje.</p>
        </Reveal>
        <Reveal>
          <p className="p2-about__more">Manejo por el <strong>Mapa Ceibo</strong> en Euro Truck Simulator 2. Vos elegís el origen, el destino y la empresa en la boletería, y el viaje sale en video.</p>
        </Reveal>
      </section>

      <div className="p2-band" aria-hidden="true">
        <div className="p2-band__track">
          {[0, 1].map(k => (
            <React.Fragment key={k}>
              {["Mapa Ceibo", "Larga distancia", "Rutas argentinas", "Skins propias", "Comunidad", "Boletería en vivo"].map(t => <span key={t}>{t}</span>)}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* VIDEOS */}
      <section className="p2-sec p2-light" id="videos">
        <div className="p2-wrap">
          <div className="p2-head">
            <h2 className="p2-title">Últimos videos</h2>
            <p className="p2-sub">Los viajes más nuevos del canal de YouTube.</p>
          </div>
          <Reveal>
            <a href={videoActual.link} target="_blank" rel="noopener noreferrer" className="p2-video">
              <img src={ytThumb(videoActual.miniatura, "maxres")} alt="" onError={(e) => { e.currentTarget.src = ytThumb(videoActual.miniatura, "hq"); }} />
              <span className="p2-video__info">
                <span className="p2-tag">Nuevo video</span>
                <span className="p2-video__name">{videoActual.titulo}</span>
              </span>
            </a>
            <div className="p2-thumbs">
              {videosYoutube.map((v, i) => (
                <button key={v.link} className="p2-thumb" aria-current={i === currentVideoIndex} aria-label={v.titulo} onClick={() => setCurrentVideoIndex(i)}>
                  <img src={ytThumb(v.miniatura, "mq")} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          </Reveal>
          <div className="p2-socials">
            {redes.map(r => (
              <a key={r.label} className="p2-btn" href={r.href} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={r.d} /></svg> {r.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* BOLETERÍA */}
      <section className="p2-sec p2-soft" id="boleteria">
        <div className="p2-wrap" style={{ display: "grid", gap: 24 }}>
          <div className="p2-head" style={{ marginBottom: 8 }}>
            <p className="p2-label" style={{ margin: 0 }}>Centro de operaciones · Argentina</p>
            <h2 className="p2-title">Boletería</h2>
            <p className="p2-sub">Elegí origen y destino tocando el mapa o escribiendo abajo.</p>
          </div>

          <div style={{ textAlign: "center" }}>
            <div className="p2-toggle" role="group" aria-label="Qué elegís en el mapa">
              <button type="button" aria-pressed={modoSeleccionMapa === "origen"} onClick={() => setModoSeleccionMapa("origen")}>Origen {origen ? `· ${origen}` : ""}</button>
              <button type="button" aria-pressed={modoSeleccionMapa === "destino"} onClick={() => setModoSeleccionMapa("destino")}>Destino {destino ? `· ${destino}` : ""}</button>
            </div>
          </div>

          <div className="p2-map">
            <GloboCeibo
              ref={mapApiRef}
              ciudades={todasLasCiudades}
              origen={origen}
              destino={destino}
              modoSeleccionMapa={modoSeleccionMapa}
              onSelectCity={(ciudad: string) => {
                if (modoSeleccionMapa === "origen") {
                  setOrigen(ciudad);
                  setEmpresa("");
                  if (ciudad === destino) setDestino("");
                } else {
                  setDestino(ciudad);
                }
                enfocarCiudadEnMapa(ciudad);
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p2-field">
              <label className="p2-label" htmlFor="p2-origen">Origen</label>
              <input
                id="p2-origen"
                type="text"
                placeholder="Ej: Jujuy, baires, america..."
                className="p2-input"
                value={origen}
                onChange={(e) => {
                  const val = e.target.value;
                  setOrigen(val);
                  const encontrada = buscarCiudad(val);
                  if (encontrada) {
                    setOrigen(encontrada);
                    setEmpresa("");
                    if (encontrada === destino) setDestino("");
                    enfocarCiudadEnMapa(encontrada);
                  }
                }}
                list="ciudades-sugerencias"
              />
            </div>
            <div className="p2-field">
              <label className="p2-label" htmlFor="p2-destino">Destino</label>
              <input
                id="p2-destino"
                type="text"
                placeholder="Ej: bariloche, salta, america..."
                className="p2-input"
                value={destino}
                onChange={(e) => {
                  const val = e.target.value;
                  setDestino(val);
                  const encontrada = buscarCiudad(val);
                  if (encontrada) {
                    setDestino(encontrada);
                    enfocarCiudadEnMapa(encontrada);
                  }
                }}
                list="ciudades-sugerencias"
              />
            </div>
            <div className="p2-field md:col-span-2">
              <label className="p2-label" htmlFor="p2-empresa">Empresa{empresaOk ? ` · ${empresaOk}` : ""}</label>
              <div className="p2-emp">
                <div className="p2-emp__top">
                  <div className="p2-emp__tabs" role="tablist" aria-label="Tipo de empresa">
                    {([["regular", "Línea regular", cuentaRegular], ["turismo", "Turismo", cuentaTurismo]] as const).map(([k, t, n]) => (
                      <button key={k} type="button" role="tab" aria-selected={tabEmpresa === k} onClick={() => setTabEmpresa(k)}>
                        {t} <span>{n}</span>
                      </button>
                    ))}
                  </div>
                  <div className="p2-emp__search">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="7" cy="7" r="5" /><path d="m11 11 3.5 3.5" /></svg>
                    <input id="p2-empresa" type="search" autoComplete="off" placeholder="Buscá tu empresa..." value={buscaEmpresa} onChange={(e) => setBuscaEmpresa(e.target.value)} />
                  </div>
                </div>
                <div className="p2-emp__grid" role="tabpanel">
                  {gruposEmpresa.map(([titulo, lista]) => lista.length > 0 && (
                    <React.Fragment key={titulo || "todas"}>
                      {titulo && <p className="p2-emp__sep"><span>{titulo}</span><i>{lista.length}</i></p>}
                      {lista.map((n) => {
                        const [fondo, letra] = colorEmpresa(n);
                        const libre = n === "Elijo Yo";
                        return (
                          <button key={n} type="button" className={`p2-boleto${libre ? " p2-boleto--libre" : ""}`} aria-pressed={empresaOk === n} onClick={() => setEmpresa(n)}>
                            <span className="p2-boleto__talon" style={{ background: libre ? "var(--sol)" : fondo, color: libre ? "var(--oscuro)" : letra }}>{libre ? "?" : siglaEmpresa(n)}</span>
                            <span className="p2-boleto__txt">
                              <b>{n}</b>
                              <small className={deLaRuta.has(n) ? "es-ruta" : ""}>
                                {libre ? "La elegís vos en el video" : tabEmpresa === "turismo" ? "Turismo · Chárter" : deLaRuta.has(n) ? "✓ Hace esta ruta" : "Línea regular"}
                              </small>
                            </span>
                            <span className="p2-boleto__sello" aria-hidden="true">Elegida</span>
                          </button>
                        );
                      })}
                    </React.Fragment>
                  ))}
                  {gruposEmpresa.every(([, l]) => l.length === 0) && <p className="p2-emp__nada">No encontramos ninguna empresa con ese nombre.</p>}
                </div>
              </div>
            </div>
            <datalist id="ciudades-sugerencias">
              {listaCiudadesUnicas.map((c) => (<option key={c} value={c} />))}
            </datalist>
          </div>

          <div style={{ maxWidth: 620, margin: "0 auto", width: "100%" }}>
            {rutaLista && empresaOk ? (
              !isSubscriber ? (
                <div className="p2-card" style={{ textAlign: "center", display: "grid", gap: 12 }}>
                  <Users className="w-9 h-9 mx-auto" />
                  <h3 style={{ fontFamily: "var(--f-sans)", fontWeight: 600, fontSize: "1.3rem", margin: 0 }}>¡Ruta lista! Suscribite para continuar</h3>
                  <p style={{ margin: 0, opacity: 0.75, fontSize: ".9rem" }}>Para confirmar tu pasaje en la fila tenés que estar suscripto a Paseando por ETS 2.</p>
                  <button type="button" onClick={handleVerificarSuscripcion} disabled={verificando} className="p2-btn p2-btn--dark p2-btn--block">
                    {verificando ? "Verificando suscripción..." : "Suscribirme y verificar en YouTube"}
                  </button>
                </div>
              ) : boletoConfirmado !== null ? (
                <div className="p2-card" style={{ textAlign: "center", display: "grid", gap: 8 }}>
                  <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-600" />
                  <h3 style={{ fontFamily: "var(--f-sans)", fontWeight: 600, fontSize: "1.5rem", margin: 0 }}>¡Pasaje confirmado N° {boletoConfirmado}!</h3>
                  <p style={{ margin: 0, opacity: 0.75, fontSize: ".9rem" }}>Tu viaje de <b>{origen}</b> a <b>{destino}</b> con <b>{empresa}</b> ya quedó registrado.</p>
                </div>
              ) : (
                <form onSubmit={ejecutarGuardadoPasaje}>
                  <button type="submit" disabled={isSubmitting} className="p2-btn p2-btn--dark p2-btn--block">
                    {isSubmitting ? "Emitiendo pasaje..." : "Confirmar pasaje y entrar a la fila"} <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )
            ) : (
              <p style={{ margin: 0, textAlign: "center", fontSize: ".85rem", opacity: 0.75 }}>
                Los viajes se hacen por orden de pedido. Si sale una actualización del mapa, los videos se atrasan para mostrar lo nuevo.
              </p>
            )}
          </div>
        </div>
      </section>

      <Catalogo />
      <ETS2Collections />

      {/* COMUNIDAD */}
      <section className="p2-sec p2-dark" id="comunidad">
        <div className="p2-wrap">
          <div className="p2-head">
            <h2 className="p2-title">Comunidad</h2>
            <p className="p2-sub">Los pasajes que pidieron los suscriptores, en vivo.</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Reveal className="p2-card p2-ticket">
              <p className="p2-label" style={{ margin: "0 0 4px" }}>Pasajes en fila</p>
              <p style={{ margin: "0 0 16px", fontSize: ".85rem", opacity: 0.7 }}>Si alguien pide más de 2 veces, los pedidos siguientes no se hacen.</p>
              <div className="p2-list">
                {pendientes.length > 0 ? pendientes.slice(0, 12).map((v, idx) => (
                  <div key={v.id} className="p2-item">
                    <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                      <span className="p2-num">{idx + 1}</span>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700 }}>{v.origen} → {v.destino}</div>
                        <div style={{ fontSize: ".78rem", opacity: 0.7 }}>{v.empresa}</div>
                      </div>
                    </div>
                    <span className="p2-pill">Confirmado</span>
                  </div>
                )) : <div className="p2-empty">Todavía no hay pasajes. ¡Armá el primero!</div>}
              </div>

              {noSeHaran.length > 0 && (
                <>
                  <p className="p2-label" style={{ margin: "28px 0 12px" }}>No se harán</p>
                  <div className="p2-list">
                    {noSeHaran.map((v) => (
                      <div key={v.id} className="p2-item p2-item--cancel">
                        <div>
                          <div style={{ fontWeight: 700 }}>✕ {v.origen} → {v.destino}</div>
                          <div style={{ fontSize: ".78rem", opacity: 0.7 }}>{v.empresa}</div>
                        </div>
                        <span className="p2-pill">No se hará</span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <p className="p2-label" style={{ margin: "28px 0 12px" }}>Viajes hechos</p>
              <div className="p2-list">
                {hechos.length > 0 ? hechos.map((v) => (
                  <div key={v.id} className="p2-item p2-item--done">
                    <div>
                      <div style={{ fontWeight: 700 }}>✓ {v.origen} → {v.destino}</div>
                      <div style={{ fontSize: ".78rem", opacity: 0.7 }}>{v.empresa}</div>
                    </div>
                    <span className="p2-label" style={{ opacity: 0.6 }}>Hecho</span>
                  </div>
                )) : <div className="p2-empty">Todavía no se marcó ningún viaje como hecho.</div>}
              </div>

            </Reveal>

            <Reveal className="p2-card p2-ticket">
              <p className="p2-label" style={{ margin: "0 0 4px" }}>Ranking de empresas</p>
              <p style={{ margin: "0 0 16px", fontSize: ".85rem", opacity: 0.7 }}>Las más elegidas por los suscriptores.</p>
              <div className="p2-list">
                {rankingEmpresas.length > 0 ? rankingEmpresas.slice(0, 10).map(([nombre, total], idx) => (
                  <div key={nombre} className="p2-item">
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span className="p2-num" style={idx === 0 ? { background: "var(--sol)", color: "var(--oscuro)" } : undefined}>{idx + 1}</span>
                      <span style={{ fontWeight: 700 }}>{nombre}</span>
                    </div>
                    <span className="p2-pill">{total} {total === 1 ? "pasaje" : "pasajes"}</span>
                  </div>
                )) : <div className="p2-empty">Esperando pasajes para armar el ranking...</div>}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* DONAR */}
      <section className="p2-sec p2-light p2-contact" id="donar">
        <p className="p2-label" style={{ margin: "0 0 24px" }}>¿Querés sumar a la ruta?</p>
        <a className="p2-big" href="https://link.mercadopago.com.ar/paseandoporets" target="_blank" rel="noopener noreferrer">DONAR</a>
        <p style={{ margin: "32px auto 0", maxWidth: "36ch", fontFamily: "var(--f-sans)", fontSize: "clamp(1.1rem, 1.6vw, 1.4rem)", lineHeight: 1.45 }}>
          Cada vez que la comunidad llega a la meta, sorteamos el Mapa Ceibo.
        </p>
        <div style={{ maxWidth: 420, margin: "28px auto 0", display: "grid", gap: 8 }}>
          <div className="p2-label" style={{ display: "flex", justifyContent: "space-between" }}><span>Progreso</span><span>0%</span></div>
          <div className="p2-bar"><div style={{ width: "0%" }} /></div>
        </div>
      </section>

      <footer className="p2-footer">
        <div className="p2-footer__grid">
          <div>
            <p className="p2-footer__head">¿Armamos el próximo viaje?</p>
            <a className="p2-btn" href="#boleteria">Ir a la boletería</a>
          </div>
          <div className="p2-footer__col">
            <p className="p2-footer__k">Redes</p>
            {redes.map(r => <a key={r.label} href={r.href} target="_blank" rel="noopener noreferrer">{r.label} ↗︎</a>)}
          </div>
          <div className="p2-footer__col">
            <p className="p2-footer__k">Más</p>
            <a href="https://ndiweb.com" target="_blank" rel="noopener noreferrer">Diseño: NDI | Diseño & Web ↗︎</a>
            <a href="/paseandoporets2/terminos.html">Términos y condiciones</a>
            <a href="/paseandoporets2/privacidad.html">Política de privacidad</a>
          </div>
        </div>
        <p className="p2-footer__big" aria-hidden="true">Paseando por ETS 2</p>
        <div className="p2-footer__copy">
          <span>© 2026 Paseando por ETS 2. Todos los derechos reservados.</span>
          <span>Ledesma, Jujuy, Argentina</span>
        </div>
      </footer>

      <CookieBanner />
    </div>
  );
}
