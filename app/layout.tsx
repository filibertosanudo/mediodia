import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Big_Shoulders } from "next/font/google";
import "./globals.css";
import { negocio } from "@/lib/negocio";

const atkinson = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--font-atkinson" });
const hombros = Big_Shoulders({ subsets: ["latin"], variable: "--font-hombros" });

export const metadata: Metadata = {
  metadataBase: new URL(negocio.urlSitio),
  title: {
    default: "Paneles solares en Hermosillo | Mediodía",
    template: "%s | Mediodía",
  },
  description:
    "Escribe cuánto pagaste de luz en julio y agosto y ve cuántos paneles necesitas, cuánto cuestan, en cuánto tiempo se pagan y cómo quedan en tu techo.",
  openGraph: { locale: "es_MX", type: "website", siteName: "Mediodía" },
};

export const viewport: Viewport = { themeColor: "#ffc629" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={`${atkinson.variable} ${hombros.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
