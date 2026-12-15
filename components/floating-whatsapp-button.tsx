"use client";

import { FaWhatsapp } from "react-icons/fa";
import { useStore } from "@/components/store-provider";
import { buildWhatsAppLink } from "@/lib/store-data";

export default function FloatingWhatsAppButton() {
  const { settings } = useStore();
  const href = buildWhatsAppLink(
    settings.whatsappPhone,
    settings.floatingWhatsappMessage,
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Pide por WhatsApp"
      className="fixed bottom-6 right-6 z-40 group flex items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
    >
      <span className="pointer-events-none hidden sm:inline-flex items-center mr-3 rounded-lg border border-border bg-card/95 px-3 py-1.5 text-xs font-medium text-foreground shadow-lg backdrop-blur-sm opacity-0 translate-x-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 whitespace-nowrap">
        Pide por WhatsApp
      </span>

      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/40 transition-transform duration-300 ease-out group-hover:scale-110 group-active:scale-95">
        <FaWhatsapp className="h-7 w-7 text-white" aria-hidden="true" />
      </span>
    </a>
  );
}
