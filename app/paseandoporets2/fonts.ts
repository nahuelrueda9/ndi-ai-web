import { Poppins, Courier_Prime } from "next/font/google";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-poppins" });
const courier = Courier_Prime({ subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], variable: "--font-courier" });

// Va en la raíz .p2 (y en los modales que salen por portal): el <html> lo pone el layout principal de la web.
export const fontVars = `${poppins.variable} ${courier.variable}`;
