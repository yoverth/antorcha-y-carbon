import Image from "next/image";
import { FaFire, FaFish, FaMedal } from "react-icons/fa";
import { Badge } from "@/components/ui/badge";

const features = [
  {
    icon: FaFire,
    title: "Parrilla y Asados",
    description: "Cortes seleccionados al verdadero carbón.",
  },
  {
    icon: FaFish,
    title: "Mariscos Frescos",
    description: "Sabor del mar preparado al instante.",
  },
];

export default function TraditionSection() {
  return (
    <section
      id="nosotros"
      className="scroll-mt-20 pt-8 pb-12 md:py-12 h-auto bg-background"
    >
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-12 items-center">
          {/* Image Side */}
          <div className="relative pb-4 lg:pb-0">
            <div className="relative h-[320px] sm:h-[380px] md:h-[440px] rounded-lg overflow-hidden">
              <Image
                src="/img/costilascarta.jpg"
                alt="Costillas asadas a la parrilla al carbón en Antorcha y Carbones"
                fill
                className="object-cover"
              />
            </div>

            {/* Experience Badge */}
            <div className="absolute -bottom-2 lg:-bottom-5 left-6 bg-card border border-border rounded-lg p-4 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
                  <FaMedal className="w-6 h-6 text-primary" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-accent">11 Años</p>
                  <p className="text-xs text-neutral-300">
                    Desde 2015 perfeccionando el arte de
                    <br />
                    la leña y el carbón en Pasto.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Content Side */}
          <div className="lg:pl-8">
            <Badge
              variant="outline"
              className="mb-4 text-primary border-primary"
            >
              NUESTRA TRADICIÓN
            </Badge>

            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-balance">
              El Arte de la Parrilla <br className="hidden md:block" />
              y el <span className="text-primary">Sabor del Mar.</span>
            </h2>

            <p className="text-neutral-300 mb-4 leading-relaxed">
              En el corazón de Pasto, Nariño,{" "}
              <strong className="text-foreground">Antorcha y Carbones</strong>{" "}
              combina dos grandes pasiones en un solo lugar: el sabor
              inconfundible de la carne asada a la parrilla y la frescura de
              mariscos preparados al momento.
            </p>

            <p className="text-neutral-300 mb-6 leading-relaxed">
              Cada plato es preparado al instante sobre brasas de carbón
              seleccionado para lograr ese toque ahumado tradicional, tanto en
              nuestros cortes a la parrilla como en nuestras especialidades de
              mar. Además, te acompañamos todos los días con almuerzos
              ejecutivos pensados para ofrecerte calidad y buen sazón en tu
              jornada.
            </p>

            {/* Features */}
            <div className="grid sm:grid-cols-2 gap-6">
              {features.map((feature) => (
                <div key={feature.title} className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-secondary rounded-lg flex items-center justify-center flex-shrink-0">
                    <feature.icon
                      className="w-5 h-5 text-accent"
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-neutral-300">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
