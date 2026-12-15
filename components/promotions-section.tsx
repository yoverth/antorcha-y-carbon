"use client";

import { useState } from "react";
import Image from "next/image";
import { Expand } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FaCheckCircle,
  FaClock,
  FaFire,
  FaGift,
  FaInfoCircle,
  FaPercent,
  FaWhatsapp,
} from "react-icons/fa";
import { MdLocalOffer } from "react-icons/md";
import { useStore } from "@/components/store-provider";
import { buildWhatsAppLink, type StorePromotion } from "@/lib/store-data";
import ImageLightbox from "@/components/image-lightbox";

function PromotionCard({
  promo,
  whatsappPhone,
  onImageClick,
  onShowConditions,
}: {
  promo: StorePromotion;
  whatsappPhone: string;
  onImageClick: (promo: StorePromotion) => void;
  onShowConditions: (promo: StorePromotion) => void;
}) {
  const badgeColors = {
    primary: "border-transparent bg-primary text-primary-foreground",
    accent: "border-transparent bg-accent text-accent-foreground",
    secondary: "border-transparent bg-secondary text-secondary-foreground",
  };

  return (
    <Card className="group h-full flex flex-col justify-between overflow-hidden rounded-xl border-border/50 bg-card py-0 gap-0 hover:border-primary/50 transition-all duration-300">
      <div
        role="button"
        tabIndex={0}
        aria-label={`Ver imagen completa de ${promo.title}`}
        onClick={() => onImageClick(promo)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onImageClick(promo);
          }
        }}
        className="relative w-full aspect-[4/3] shrink-0 overflow-hidden rounded-t-xl bg-secondary/40 cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
      >
        <Image
          src={promo.image || "/placeholder.svg"}
          alt={promo.title}
          fill
          className="object-cover object-center transition-transform duration-500 group-hover:scale-110"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/90 via-background/30 to-transparent" />

        {/* Category Badge */}
        <Badge
          className={`absolute top-4 left-4 z-10 inline-flex items-center whitespace-nowrap shadow-md ${badgeColors[promo.badgeColor]}`}
        >
          <FaGift className="w-3 h-3 mr-1 shrink-0" aria-hidden="true" />{" "}
          {promo.badge}
        </Badge>

        {/* Discount Badge */}
        <div className="absolute top-4 right-4 z-10 bg-primary text-primary-foreground rounded-full w-16 h-16 flex flex-col items-center justify-center shadow-lg shrink-0">
          <span className="text-xl font-bold leading-none">
            {promo.discount}
          </span>
          <span className="text-xs font-medium leading-none mt-0.5">OFF</span>
        </div>

        {/* Lightbox Expand Indicator */}
        <span className="absolute bottom-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white opacity-90 transition-colors group-hover:border-primary group-hover:bg-primary">
          <Expand className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>

      <CardContent className="flex flex-1 flex-col justify-between p-6">
        <div>
          <h3 className="font-serif text-xl font-bold text-foreground mb-2">
            {promo.title}
          </h3>
          <p className="text-neutral-300 text-sm mb-4 line-clamp-2 min-h-10">
            {promo.description}
          </p>
        </div>

        <div className="flex flex-col gap-4 mt-auto">
          {/* Price */}
          {typeof promo.originalPrice === "number" &&
            promo.originalPrice > 0 &&
            typeof promo.promoPrice === "number" &&
            promo.promoPrice > 0 && (
              <div className="flex items-center gap-3">
                <span className="text-neutral-300 line-through text-sm">
                  ${promo.originalPrice.toLocaleString("es-CO")}
                </span>
                <span className="text-primary font-bold text-2xl">
                  ${promo.promoPrice.toLocaleString("es-CO")}
                </span>
              </div>
            )}

          {/* Valid Until & Optional Conditions */}
          <div className="flex items-center justify-between gap-2 text-sm text-neutral-300">
            <div className="flex items-center gap-2 min-w-0">
              <FaClock
                className="w-4 h-4 text-primary shrink-0"
                aria-hidden="true"
              />
              <span className="truncate">{promo.validUntil}</span>
            </div>
            {promo.conditions?.trim() && (
              <button
                type="button"
                onClick={() => onShowConditions(promo)}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline shrink-0 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <FaInfoCircle className="w-3 h-3" aria-hidden="true" />{" "}
                Condiciones
              </button>
            )}
          </div>

          {/* CTA */}
          <Button
            asChild
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer"
          >
            <a
              href={buildWhatsAppLink(
                whatsappPhone,
                `Hola, quiero reservar la promo: ${promo.title}`,
              )}
              target="_blank"
              rel="noreferrer"
            >
              <FaWhatsapp className="w-4 h-4 mr-2" aria-hidden="true" />{" "}
              Reservar Promo
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function PromotionsSection() {
  const { promotions, featuredBanner, settings } = useStore();
  const [isConditionsOpen, setIsConditionsOpen] = useState(false);
  const [selectedPromoConditions, setSelectedPromoConditions] =
    useState<StorePromotion | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState("/placeholder.svg");
  const [lightboxTitle, setLightboxTitle] = useState("");

  const activePromotions = promotions.filter((promo) => promo.active !== false);
  const birthdayPromoUrl = buildWhatsAppLink(
    settings.whatsappPhone,
    featuredBanner.whatsappMessage ||
      "Hola, quiero reservar la promo de Cumpleañeros Gratis y recibir más información.",
  );

  const openPromoLightbox = (image: string, title: string) => {
    setLightboxImage(image || "/placeholder.svg");
    setLightboxTitle(title);
    setLightboxOpen(true);
  };

  return (
    <section
      id="promociones"
      className="scroll-mt-20 py-8 md:py-12 h-auto bg-secondary/30"
    >
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-6 md:mb-8">
          <Badge
            variant="outline"
            className="mb-3 border-primary/50 text-primary"
          >
            <MdLocalOffer className="w-4 h-4 mr-2" aria-hidden="true" /> OFERTAS
            ESPECIALES
          </Badge>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-3">
            Promociones <span className="text-primary">del Mes</span>
          </h2>
          <p className="text-neutral-300 max-w-2xl mx-auto">
            Aprovecha nuestras promociones y disfruta de nuestra carta
            tradicional en Pasto a precios especiales.
          </p>
        </div>

        {/* Featured Promotion Banner */}
        {featuredBanner.active !== false && (
          <div className="relative mb-6 md:mb-8 rounded-2xl overflow-hidden border border-border/50 bg-card min-h-[280px] md:min-h-[320px] flex items-center">
            <div
              role="button"
              tabIndex={0}
              aria-label={`Ver imagen completa de ${featuredBanner.title}`}
              onClick={() =>
                openPromoLightbox(featuredBanner.image, featuredBanner.title)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openPromoLightbox(featuredBanner.image, featuredBanner.title);
                }
              }}
              className="absolute inset-0 cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <Image
                src={featuredBanner.image || "/img/ceviche.jpg"}
                alt={`Promoción destacada ${featuredBanner.title}`}
                fill
                className="object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background from-10% via-background/85 via-55% to-background/25" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/50 via-transparent to-background/20" />
            </div>

            <button
              type="button"
              onClick={() =>
                openPromoLightbox(featuredBanner.image, featuredBanner.title)
              }
              aria-label={`Ampliar imagen de ${featuredBanner.title}`}
              className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-xs transition-colors hover:border-primary hover:bg-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <Expand className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="pointer-events-none relative z-10 w-full py-10 px-6 sm:px-8 md:py-12 md:px-12">
              <div className="pointer-events-auto max-w-lg">
                <Badge className="mb-4 bg-primary text-primary-foreground">
                  <FaFire className="w-3 h-3 mr-1" aria-hidden="true" />{" "}
                  {featuredBanner.badge || "PROMO DESTACADA"}
                </Badge>
                <h3 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-3">
                  {featuredBanner.title}
                </h3>
                <p className="text-foreground/90 text-sm sm:text-base leading-relaxed mb-6">
                  {featuredBanner.description}
                </p>
                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-4">
                  <Button
                    asChild
                    size="lg"
                    className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer"
                  >
                    <a
                      href={birthdayPromoUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <FaWhatsapp className="w-5 h-5 mr-2" aria-hidden="true" />{" "}
                      Reservar Ahora
                    </a>
                  </Button>
                  <Button
                    type="button"
                    size="lg"
                    variant="outline"
                    onClick={() => setIsConditionsOpen(true)}
                    className="w-full sm:w-auto border-foreground/30 bg-background/40 text-foreground hover:bg-foreground/10 cursor-pointer"
                  >
                    Ver Condiciones
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Promotions Grid */}
        {activePromotions.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {activePromotions.map((promo) => (
              <PromotionCard
                key={promo.id}
                promo={promo}
                whatsappPhone={settings.whatsappPhone}
                onImageClick={(selected) =>
                  openPromoLightbox(selected.image, selected.title)
                }
                onShowConditions={(selected) =>
                  setSelectedPromoConditions(selected)
                }
              />
            ))}
          </div>
        )}

        {/* Bottom CTA */}
        <div className="mt-8 md:mt-10 text-center">
          <p className="text-muted-foreground mb-3">
            ¿Tienes un evento especial? Contáctanos para ofertas personalizadas.
          </p>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="border-primary text-primary hover:bg-primary hover:text-primary-foreground cursor-pointer"
          >
            <a
              href={buildWhatsAppLink(
                settings.whatsappPhone,
                "Hola, quiero solicitar una cotización para un evento especial.",
              )}
              target="_blank"
              rel="noreferrer"
            >
              <FaPercent className="w-4 h-4 mr-2" aria-hidden="true" /> Solicitar
              Cotización
            </a>
          </Button>
        </div>
      </div>

      {/* Featured Banner Conditions Modal */}
      <Dialog open={isConditionsOpen} onOpenChange={setIsConditionsOpen}>
        <DialogContent className="sm:max-w-lg bg-card border-border text-foreground max-h-[90vh] overflow-y-auto">
          <DialogHeader className="text-left">
            <Badge className="w-fit bg-primary/15 text-primary border border-primary/30 mb-1">
              <FaFire className="w-3 h-3 mr-1" aria-hidden="true" /> CONDICIONES
              DE LA PROMOCIÓN
            </Badge>
            <DialogTitle className="font-serif text-2xl font-bold text-foreground">
              {featuredBanner.title}
            </DialogTitle>
            <DialogDescription className="text-neutral-300 text-sm leading-relaxed">
              {featuredBanner.conditionsIntro}
            </DialogDescription>
          </DialogHeader>

          <ul className="space-y-3 my-2">
            {featuredBanner.conditions.map((condition, idx) => (
              <li
                key={`${idx}-${condition.slice(0, 16)}`}
                className="flex items-start gap-3 rounded-lg border border-border/50 bg-background/60 p-3.5 text-sm text-foreground/95 leading-relaxed"
              >
                <FaCheckCircle
                  className="w-4 h-4 text-primary shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{condition}</span>
              </li>
            ))}
          </ul>

          <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsConditionsOpen(false)}
              className="w-full sm:w-auto border-border text-foreground hover:bg-secondary cursor-pointer"
            >
              Entendido
            </Button>
            <Button
              asChild
              className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer"
            >
              <a
                href={birthdayPromoUrl}
                target="_blank"
                rel="noreferrer"
              >
                <FaWhatsapp className="w-4 h-4 mr-2" aria-hidden="true" />{" "}
                Reservar Ahora
              </a>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Per-Promotion Conditions Modal */}
      <Dialog
        open={selectedPromoConditions !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedPromoConditions(null);
        }}
      >
        <DialogContent className="sm:max-w-md bg-card border-border text-foreground max-h-[90vh] overflow-y-auto">
          {selectedPromoConditions && (
            <>
              <DialogHeader className="text-left">
                <Badge className="w-fit bg-primary/15 text-primary border border-primary/30 mb-1">
                  <FaGift className="w-3 h-3 mr-1" aria-hidden="true" />{" "}
                  CONDICIONES DE LA PROMO
                </Badge>
                <DialogTitle className="font-serif text-2xl font-bold text-foreground">
                  {selectedPromoConditions.title}
                </DialogTitle>
                <DialogDescription className="text-neutral-300 text-sm">
                  {selectedPromoConditions.validUntil} —{" "}
                  {selectedPromoConditions.discount} OFF
                </DialogDescription>
              </DialogHeader>

              <div className="rounded-lg border border-border/50 bg-background/60 p-4 text-sm text-foreground/95 leading-relaxed whitespace-pre-line">
                {selectedPromoConditions.conditions}
              </div>

              <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedPromoConditions(null)}
                  className="w-full sm:w-auto border-border text-foreground hover:bg-secondary cursor-pointer"
                >
                  Entendido
                </Button>
                <Button
                  asChild
                  className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer"
                >
                  <a
                    href={buildWhatsAppLink(
                      settings.whatsappPhone,
                      `Hola, quiero reservar la promo: ${selectedPromoConditions.title}`,
                    )}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <FaWhatsapp className="w-4 h-4 mr-2" aria-hidden="true" />{" "}
                    Reservar Promo
                  </a>
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ImageLightbox
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        images={[lightboxImage]}
        currentIndex={0}
        onIndexChange={() => {}}
        title={lightboxTitle}
      />
    </section>
  );
}
