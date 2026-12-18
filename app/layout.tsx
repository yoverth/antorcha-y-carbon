import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import { CartProvider } from "@/components/cart-provider";
import { StoreProvider } from "@/components/store-provider";
import { Toaster } from "@/components/ui/toaster";
import FloatingWhatsAppButton from "@/components/floating-whatsapp-button";
import { CookieConsentManager } from "@/components/cookie-consent";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Antorcha y Carbones - El Brillo del Hogar en Pasto",
  description:
    "Antorcha y Carbones: restaurante de parrilla tradicional en Pasto, Nariño. Sabor ancestral forjado en el corazón de Nariño. Donde la brasa se encuentra con la tradición.",
  generator: "v0.app",
  icons: {
    icon: "/logo_antorcha_carbon.png",
    shortcut: "/logo_antorcha_carbon.png",
    apple: "/logo_antorcha_carbon.png",
  },
  openGraph: {
    title: "Antorcha y Carbones - El Brillo del Hogar en Pasto",
    description:
      "Antorcha y Carbones: restaurante de parrilla tradicional en Pasto, Nariño. Sabor ancestral forjado en el corazón de Nariño.",
    images: [
      {
        url: "/logo_antorcha_carbon.png",
        alt: "Logo oficial de Antorcha y Carbones",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <body
        className={`${playfair.variable} ${inter.variable} font-sans antialiased`}
      >
        <StoreProvider>
          <CartProvider>
            {children}
            <FloatingWhatsAppButton />
            <CookieConsentManager />
            <Toaster />
          </CartProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
