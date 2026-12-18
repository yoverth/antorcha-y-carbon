"use client";

import Link from "next/link";
import { ArrowLeft, Building2, FileText, ShieldCheck } from "lucide-react";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/components/store-provider";
import { buildWhatsAppLink, sanitizeWhatsappPhone } from "@/lib/store-data";

export interface LegalSection {
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalBusinessInfo {
  businessName: string;
  nit: string;
  legalEmail: string;
  address: string;
  city: string;
  phone1: string;
  whatsappDigits: string;
  whatsappLink: string;
}

interface LegalPageLayoutProps {
  badgeText: string;
  title: string;
  highlightedWord: string;
  subtitle: string;
  lastUpdated?: string;
  sections: LegalSection[];
  children?: React.ReactNode;
}

const LEGAL_NAV_LINKS = [
  { href: "/privacidad", label: "Política de Privacidad" },
  { href: "/terminos", label: "Términos y Condiciones" },
  { href: "/reembolsos", label: "Cancelaciones y Reembolsos" },
  { href: "/cookies", label: "Política de Cookies" },
];

export function useLegalBusinessInfo(): LegalBusinessInfo {
  const { settings } = useStore();
  const businessName = settings.legalName.trim() || "Antorcha y Carbones";
  const nit = settings.nit.trim();
  const legalEmail = settings.legalEmail.trim();
  const address =
    settings.address.trim() || "Parque Bolívar, Calle 21 Carrera 7-15";
  const city = settings.cityReference.trim() || "Pasto, Nariño, Colombia";
  const phone1 = settings.phone1.trim();
  const whatsappDigits = sanitizeWhatsappPhone(settings.whatsappPhone);
  const whatsappLink = buildWhatsAppLink(settings.whatsappPhone);

  return {
    businessName,
    nit,
    legalEmail,
    address,
    city,
    phone1,
    whatsappDigits,
    whatsappLink,
  };
}

export default function LegalPageLayout({
  badgeText,
  title,
  highlightedWord,
  subtitle,
  lastUpdated = "Diciembre de 2026",
  sections,
  children,
}: LegalPageLayoutProps) {
  const info = useLegalBusinessInfo();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Header />

      <main className="flex-1 pt-24 pb-12 md:pt-28 md:pb-16">
        <div className="container mx-auto px-4 max-w-4xl space-y-8">
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-neutral-300 hover:text-primary transition-colors rounded-md px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Volver al inicio
            </Link>

            <div>
              <Badge
                variant="outline"
                className="mb-3 border-primary/50 text-primary"
              >
                <ShieldCheck className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                {badgeText}
              </Badge>

              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-foreground leading-tight">
                {title}{" "}
                <span className="text-primary">{highlightedWord}</span>
              </h1>

              <p className="mt-3 text-base text-neutral-300 leading-relaxed max-w-3xl">
                {subtitle}
              </p>

              <p className="mt-2 text-xs text-neutral-300">
                Última actualización: {lastUpdated} — {info.city}.
              </p>
            </div>
          </div>

          {/* Dynamic Business Identification & Contact Card */}
          <section
            aria-label="Datos del establecimiento y canales de atención"
            className="rounded-xl border border-border bg-card/80 p-5 space-y-2.5"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
              <Building2 className="w-4 h-4" aria-hidden="true" />
              Datos del Establecimiento y Atención al Titular
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-neutral-300">
              <p>
                <strong className="text-foreground">Razón social:</strong>{" "}
                {info.businessName}
              </p>

              {info.nit && (
                <p>
                  <strong className="text-foreground">NIT / Documento:</strong>{" "}
                  {info.nit}
                </p>
              )}

              <p>
                <strong className="text-foreground">Ubicación:</strong>{" "}
                {info.address}, {info.city}
              </p>

              {info.phone1 && (
                <p>
                  <strong className="text-foreground">Teléfono:</strong>{" "}
                  {info.phone1}
                </p>
              )}

              <p>
                <strong className="text-foreground">WhatsApp oficial:</strong>{" "}
                <a
                  href={info.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline underline-offset-2 hover:text-primary/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-xs"
                >
                  +{info.whatsappDigits}
                </a>
              </p>

              {info.legalEmail && (
                <p>
                  <strong className="text-foreground">
                    Correo de contacto / Habeas Data:
                  </strong>{" "}
                  <a
                    href={`mailto:${info.legalEmail}`}
                    className="text-primary underline underline-offset-2 hover:text-primary/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-xs break-all"
                  >
                    {info.legalEmail}
                  </a>
                </p>
              )}
            </div>

            {!info.legalEmail && (
              <p className="text-xs sm:text-sm text-neutral-300 pt-1 leading-relaxed">
                Las solicitudes de datos personales, peticiones o reclamos se
                atienden a través de nuestro canal oficial de WhatsApp (+
                {info.whatsappDigits}) o directamente en nuestro punto físico en{" "}
                {info.address}, {info.city}.
              </p>
            )}
          </section>

          {/* Legal Sections */}
          <div className="space-y-5">
            {sections.map((section) => (
              <section
                key={section.title}
                className="rounded-xl border border-border bg-card p-6 space-y-3"
              >
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-foreground">
                  {section.title}
                </h2>

                {section.paragraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-sm sm:text-base text-neutral-300 leading-relaxed"
                  >
                    {paragraph}
                  </p>
                ))}

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="list-disc pl-5 space-y-2 pt-1 text-sm sm:text-base text-neutral-300 leading-relaxed">
                    {section.bullets.map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {children}
          </div>

          {/* Related Legal Pages */}
          <nav
            aria-label="Documentos legales relacionados"
            className="rounded-xl border border-border/70 bg-secondary/30 p-5"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-3">
              <FileText className="w-4 h-4 text-primary" aria-hidden="true" />
              Otros documentos legales
            </div>
            <div className="flex flex-wrap gap-3">
              {LEGAL_NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg border border-border bg-card px-3.5 py-2 text-xs sm:text-sm text-neutral-300 hover:border-primary/60 hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>
        </div>
      </main>

      <Footer />
    </div>
  );
}
