import Image from "next/image";
import Link from "next/link";
import { FaArrowRight, FaMapMarkerAlt } from "react-icons/fa";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function HistorySection() {
  return (
    <section
      id="historia"
      className="scroll-mt-20 py-8 md:py-12 h-auto bg-background"
    >
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Content Side */}
          <div>
            <Badge
              variant="outline"
              className="mb-3 text-primary border-primary"
            >
              NUESTRA HISTORIA
            </Badge>

            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold mb-5 text-balance">
              Nuestra Historia, <br className="hidden md:block" />
              por <span className="text-primary">Sandra Torres.</span>
            </h2>

            <p className="text-muted-foreground mb-4 leading-relaxed">
              Soy Sandra Torres, fundadora de{" "}
              <strong className="text-foreground">Antorcha y Carbones</strong>.
              Crecí en una familia apasionada por la cocina colombiana, rodeada
              de los aromas y tradiciones de la gastronomía valluna, caucana y
              nariñense.
            </p>

            <p className="text-muted-foreground mb-4 leading-relaxed">
              En 2015 la vida me trajo a Pasto en medio de un momento muy
              difícil. Después de sufrir un hurto en mi apartamento en Cali,
              identificar a los responsables y denunciarlos, las autoridades me
              recomendaron alejarme de la ciudad por un tiempo. Llegué a esta
              hermosa tierra buscando paz, sin imaginar que aquí encontraría mi
              lugar en el mundo.
            </p>

            <p className="text-muted-foreground mb-6 leading-relaxed">
              Hoy no me quiero ir de Pasto. Aquí construí{" "}
              <strong className="text-foreground">Antorcha y Carbones</strong>{" "}
              para mi gente, un sueño hecho realidad que me ha permitido sacar a
              mis hijos adelante con trabajo honesto y mucho corazón. Me encanta
              cocinar para los demás, y mi mayor satisfacción siempre será ver
              una sonrisa en cada cliente cuando disfruta de nuestra comida.
            </p>

            <Button
              asChild
              variant="outline"
              className="border-border text-neutral-300 hover:border-primary/60 hover:bg-primary/10 hover:text-foreground transition-colors"
            >
              <Link href="/#menu">
                Ver nuestros platos
                <FaArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          {/* Image Side */}
          <div className="relative">
            <div className="relative h-[320px] sm:h-[380px] md:h-[440px] rounded-lg overflow-hidden border border-border">
              <Image
                src="/img/equipo.jpg"
                alt="Sandra Torres y el equipo de Antorcha y Carbones en Pasto"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />

              {/* Corner Badge */}
              <div className="absolute bottom-4 right-4 bg-card/95 backdrop-blur-sm border border-border rounded-lg px-4 py-2.5 shadow-lg">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 bg-primary/20 rounded-md flex items-center justify-center shrink-0">
                    <FaMapMarkerAlt
                      className="w-4 h-4 text-primary"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-foreground">
                    Desde 2015 — Pasto, Nariño
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
