import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import { Proveedores } from "@trainer/components/Proveedores";
import { GoogleAnalytics } from "@trainer/components/analitica/GoogleAnalytics";
import { AvisoCookies } from "@trainer/components/analitica/AvisoCookies";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
// Incluida en el repo para que la publicación no dependa de descargarla de Google.
const robotoCondensed = localFont({
  src: [
    { path: "./fonts/roboto-condensed-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/roboto-condensed-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "./fonts/roboto-condensed-latin-900-normal.woff2", weight: "900", style: "normal" },
    { path: "./fonts/roboto-condensed-latin-900-italic.woff2", weight: "900", style: "italic" },
  ],
  variable: "--font-roboto-condensed",
  display: "swap",
});

const indexable = process.env.TRAINER_INDEXABLE === "true";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_TRAINER_URL ?? "https://entrenamientodecash.atrpoker.com"),
  title: {
    default: "Trainer Preflop de Cash · ATR Poker",
    template: "%s · Trainer Preflop ATR",
  },
  description: "Entrená tus decisiones preflop de cash 6-max gratis, desde el celular.",
  robots: indexable ? undefined : { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#020d14",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${robotoCondensed.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <Proveedores>{children}</Proveedores>
        <AvisoCookies />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
