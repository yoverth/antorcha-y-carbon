"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FaChevronDown } from "react-icons/fa";
import { OFFICIAL_LOGO_URL } from "@/lib/brand";
import { scrollToSection } from "@/lib/utils";

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/img/equipo.jpg"
          alt="Equipo y parrilla del restaurante Antorcha y Carbones en Pasto"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 text-center pt-24 pb-16">
        {/* Logo */}
        <div className="mb-6 flex justify-center">
          <div className="relative w-24 h-24 md:w-32 md:h-32">
            <Image
              src={OFFICIAL_LOGO_URL}
              alt="Logo oficial de Antorcha y Carbones"
              fill
              className="object-cover rounded-full"
            />
          </div>
        </div>

        {/* Main Title */}
        <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold mb-4 text-balance">
          Cocinando con Amor{" "}
          <span className="text-primary">para Alimentar tu Alma</span>
        </h1>

        {/* Subtitle */}
        <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto mb-8 text-balance">
          Tradición, sabor y pasión por la buena cocina.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            size="lg"
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6 text-lg cursor-pointer"
            onClick={() => scrollToSection("menu")}
          >
            Ver Nuestra Carta
          </Button>

          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-foreground/30 text-foreground hover:bg-foreground/10 px-8 py-6 text-lg"
          >
            <Link href="/nosotros">Nuestra Historia</Link>
          </Button>
        </div>
      </div>

      {/* Scroll Indicator */}
      <button
        type="button"
        aria-label="Ir a la sección Nuestra Tradición"
        onClick={() => scrollToSection("nosotros")}
        className="group absolute bottom-6 left-1/2 -translate-x-1/2 z-10 animate-bounce cursor-pointer p-2 text-neutral-300 hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-full"
      >
        <FaChevronDown
          className="w-6 h-6 transition-transform duration-300 group-hover:translate-y-1"
          aria-hidden="true"
        />
      </button>
    </section>
  );
}
