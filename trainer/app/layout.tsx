import type { Metadata, Viewport } from "next";
import { Inter, Unbounded } from "next/font/google";
import { PieResponsable } from "@trainer/components/PieResponsable";
import { Proveedores } from "@trainer/components/Proveedores";
import { BarraSuperior } from "@trainer/components/cuenta/BarraSuperior";
import { GoogleAnalytics } from "@trainer/components/analitica/GoogleAnalytics";
import { AvisoCookies } from "@trainer/components/analitica/AvisoCookies";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const unbounded = Unbounded({
  subsets: ["latin"],
  weight: ["700", "900"],
  variable: "--font-unbounded",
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
  themeColor: "#020d14",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${unbounded.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <Proveedores>
          <BarraSuperior />
          <main className="mx-auto w-full max-w-md flex-1 px-4 py-5">{children}</main>
        </Proveedores>
        <PieResponsable />
        <AvisoCookies />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
