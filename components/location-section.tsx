"use client";

import Image from "next/image";
import {
  FaArrowRight,
  FaClock,
  FaMapMarkerAlt,
  FaPhone,
  FaWhatsapp,
} from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useStore } from "@/components/store-provider";
import { buildWhatsAppLink } from "@/lib/store-data";

export default function LocationSection() {
  const { settings } = useStore();

  const fullAddressQuery = `Antorcha y Carbones, ${settings.address}, ${settings.cityReference}`;
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    fullAddressQuery,
  )}&t=&z=17&ie=UTF8&iwloc=&output=embed`;
  const mapOpenUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    fullAddressQuery,
  )}`;

  const phoneDetails = [settings.phone1, settings.phone2].filter(
    (phone) => phone.trim().length > 0,
  );

  const contactInfo = [
    {
      icon: FaMapMarkerAlt,
      title: "Dirección",
      details: [settings.address, settings.cityReference],
    },
    {
      icon: FaClock,
      title: "Horario",
      details: [settings.schedule],
    },
    {
      icon: FaPhone,
      title: "Teléfono",
      details: phoneDetails.length > 0 ? phoneDetails : ["Por confirmar"],
    },
  ];

  return (
    <section
      id="ubicacion"
      className="scroll-mt-20 py-8 md:py-12 h-auto bg-background"
    >
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-6 md:mb-8">
          <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold mb-3">
            Encuéntranos en <span className="text-primary">Pasto</span>
          </h2>
          <p className="text-neutral-300 max-w-2xl mx-auto">
            Te esperamos en el corazón de la ciudad para compartir nuestra mesa y
            cocina al carbón en Pasto.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Map */}
          <div className="relative w-full h-[300px] lg:h-full lg:min-h-[380px] rounded-xl overflow-hidden border border-border bg-card">
            <iframe
              src={mapEmbedUrl}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title={`Ubicación Antorcha y Carbones - ${settings.address}`}
              className="w-full h-full grayscale"
            />

            {/* Floating Interactive Location Card */}
            <a
              href={mapOpenUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Abrir ubicación de Antorcha y Carbones en Google Maps"
              className="group absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-[340px] z-10 flex items-center gap-3 rounded-xl bg-black/80 backdrop-blur-md border border-white/15 p-3 shadow-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/80 hover:bg-black/90"
            >
              <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden shrink-0 border border-white/10">
                <Image
                  src="/img/equipo.jpg"
                  alt="Fachada y equipo del restaurante Antorcha y Carbones en Pasto"
                  fill
                  className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-serif text-sm sm:text-base font-bold text-white leading-tight truncate">
                  Antorcha y Carbones
                </p>
                <p className="text-xs text-neutral-300 leading-snug mt-0.5 truncate">
                  {settings.address}
                </p>
                <p className="text-[11px] sm:text-xs font-medium text-primary mt-1 flex items-center gap-1">
                  <span>Toca para abrir en Google Maps</span>
                  <FaArrowRight
                    className="w-2.5 h-2.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </p>
              </div>
            </a>
          </div>

          {/* Contact Info */}
          <div className="flex flex-col justify-between gap-4 h-full">
            <div className="grid grid-cols-1 gap-4 flex-1 auto-rows-fr">
              {contactInfo.map((info) => (
                <Card
                  key={info.title}
                  className="bg-card border-border py-0 gap-0 h-full justify-center"
                >
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className="w-11 h-11 bg-primary/20 rounded-lg flex items-center justify-center shrink-0">
                      <info.icon
                        className="w-5 h-5 text-primary"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-foreground text-base leading-tight mb-1">
                        {info.title}
                      </h3>
                      {info.details.map((detail, index) => (
                        <p
                          key={index}
                          className="text-sm text-neutral-300 leading-snug"
                        >
                          {detail}
                        </p>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* WhatsApp Button */}
            <Button
              asChild
              size="lg"
              className="w-full h-12 bg-[#25D366] hover:bg-[#25D366]/90 text-white font-semibold shrink-0 cursor-pointer"
            >
              <a
                href={buildWhatsAppLink(settings.whatsappPhone)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaWhatsapp className="w-5 h-5 mr-2" aria-hidden="true" />
                Reservar por WhatsApp
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
