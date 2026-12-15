import Image from "next/image";
import { FaQuoteLeft } from "react-icons/fa";
import { OFFICIAL_LOGO_URL } from "@/lib/brand";

export default function TestimonialSection() {
  return (
    <section className="py-8 md:py-12 h-auto bg-secondary/50">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          {/* Quote Icon */}
          <div className="flex justify-center mb-5">
            <div className="w-14 h-14 bg-primary/20 rounded-full flex items-center justify-center">
              <FaQuoteLeft className="w-7 h-7 text-primary" aria-hidden="true" />
            </div>
          </div>

          {/* Quote */}
          <blockquote className="font-serif text-2xl md:text-3xl lg:text-4xl italic text-foreground mb-6 md:mb-8 leading-relaxed text-balance">
            {'"'}La cocina no es solo fuego, es la memoria de nuestras raíces nariñenses servida en un plato.{'"'}
          </blockquote>

          {/* Author */}
          <div className="flex items-center justify-center gap-4">
            <div className="relative w-14 h-14 rounded-full overflow-hidden bg-background shrink-0 shadow-md">
              <Image
                src={OFFICIAL_LOGO_URL}
                alt="Logo oficial de Antorcha & Carbón"
                fill
                className="object-cover object-center"
              />
            </div>
            <div className="text-left">
              <p className="font-bold text-foreground">Sandra Torres</p>
              <p className="text-sm text-neutral-300">
                Chef Principal — Antorcha &amp; Carbón
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
