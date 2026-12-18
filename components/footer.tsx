"use client";

import Link from "next/link";
import {
  FaTiktok,
  FaWhatsapp,
  FaFacebook,
  FaInstagram,
} from "react-icons/fa";
import { OFFICIAL_LOGO_URL } from "@/lib/brand";
import { useStore } from "@/components/store-provider";
import { buildWhatsAppLink, sanitizeWhatsappPhone } from "@/lib/store-data";

const LEGAL_LINKS = [
  { href: "/privacidad", label: "Política de Privacidad" },
  { href: "/terminos", label: "Términos y Condiciones" },
  { href: "/reembolsos", label: "Cancelaciones y Reembolsos" },
  { href: "/cookies", label: "Política de Cookies" },
];

export default function Footer() {
  const { settings } = useStore();

  const businessName = settings.legalName.trim() || "Antorcha y Carbones";
  const nit = settings.nit.trim();
  const legalEmail = settings.legalEmail.trim();
  const address = settings.address.trim();
  const city = settings.cityReference.trim();
  const phone1 = settings.phone1.trim();
  const whatsappDigits = sanitizeWhatsappPhone(settings.whatsappPhone);

  const socialLinks = [
    {
      icon: FaTiktok,
      href: settings.tiktokUrl.trim(),
      label: `TikTok de ${businessName}`,
    },
    {
      icon: FaWhatsapp,
      href: buildWhatsAppLink(settings.whatsappPhone),
      label: `WhatsApp de ${businessName}`,
    },
    {
      icon: FaFacebook,
      href: settings.facebookUrl.trim(),
      label: `Facebook de ${businessName}`,
    },
    {
      icon: FaInstagram,
      href: settings.instagramUrl.trim(),
      label: `Instagram de ${businessName}`,
    },
  ].filter((social) => social.href.length > 0);

  const contactDetails = [
    phone1 ? `Tel: ${phone1}` : "",
    whatsappDigits ? `WhatsApp: +${whatsappDigits}` : "",
    legalEmail,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <footer className="bg-background border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4 text-center lg:text-left">
          {/* Izquierda: Logo + Marca + Ubicación y Copyright */}
          <div className="flex flex-col sm:flex-row items-center gap-3 min-w-0">
            <Link
              href="/"
              aria-label={`Ir al inicio - ${businessName}`}
              className="rounded-full shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <img
                src={OFFICIAL_LOGO_URL}
                alt={`Logo oficial de ${businessName}`}
                className="w-9 h-9 rounded-full object-cover"
              />
            </Link>

            <div className="min-w-0 space-y-0.5">
              <Link
                href="/"
                className="inline-block font-serif text-base font-bold text-foreground hover:text-primary transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                {businessName}
              </Link>
              <p className="text-xs text-neutral-300 leading-snug">
                {[address, city].filter(Boolean).join(" · ")}
                {nit ? ` · NIT: ${nit}` : ""} · © 2026 {businessName}. Todos los derechos reservados.
              </p>
              {contactDetails && (
                <p className="text-[11px] text-neutral-400 leading-snug">
                  {contactDetails}
                </p>
              )}
            </div>
          </div>

          {/* Centro: Enlaces legales compactos */}
          <nav
            aria-label="Enlaces legales"
            className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-neutral-400"
          >
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-white transition-colors rounded px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Derecha: Íconos de redes sociales */}
          <div className="flex items-center justify-center gap-4 shrink-0">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="p-1.5 rounded-md text-neutral-300 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <social.icon className="w-5 h-5" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
