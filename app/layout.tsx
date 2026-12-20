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

const siteUrl = "https://www.antorchaycarbones.com";
const seoTitle =
  "Antorcha y Carbones - Cocinando con amor para alimentar tu alma";
const seoDescription =
  "Restaurante en Pasto, Nariño (Parque Bolívar). Carnes a la parrilla, cocina colombiana, arroces y almuerzos preparados al carbón. Consulta nuestro menú y pide por WhatsApp.";
const ogImageUrl = `${siteUrl}/og-image.jpg`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: seoTitle,
  description: seoDescription,
  generator: "v0.app",
  alternates: {
    canonical: `${siteUrl}/`,
  },
  icons: {
    icon: "/logo_antorcha_carbon.png",
    shortcut: "/logo_antorcha_carbon.png",
    apple: "/logo_antorcha_carbon.png",
  },
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName: "Antorcha y Carbones",
    url: `${siteUrl}/`,
    title: seoTitle,
    description: seoDescription,
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: seoTitle,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: seoTitle,
    description: seoDescription,
    images: [
      {
        url: ogImageUrl,
        alt: seoTitle,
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
