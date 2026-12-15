import type { Metadata, Viewport } from "next";
import { Archivo, Instrument_Serif } from "next/font/google";
import { brand } from "@/config/brand";
import { isTestMode } from "@/config/store";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  display: "swap",
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin", "latin-ext"],
  weight: "400",
  style: "italic",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(brand.url),
  title: {
    default: `${brand.name} — Sveža piletina sa dostavom na kućnu adresu`,
    template: `%s · ${brand.name}`,
  },
  description:
    "Sveža domaća piletina sa dostavom u hladnom lancu: pileći file, batak, cela piletina, marinirano za roštilj i porodični paketi. Plaćanje pouzećem.",
  applicationName: brand.name,
  openGraph: { type: "website", locale: "sr_RS", siteName: brand.name },
  robots: isTestMode ? { index: false, follow: false } : undefined,
};

export const viewport: Viewport = {
  themeColor: "#17130f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sr-Latn" className={`${archivo.variable} ${instrument.variable}`}>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
