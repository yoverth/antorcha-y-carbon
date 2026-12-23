"use client";

import { useState } from "react";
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
  FaWhatsapp,
} from "react-icons/fa";
import { MdLocalOffer } from "react-icons/md";
import { useStore } from "@/components/store-provider";
import { buildWhatsAppLink, type StorePromotion } from "@/lib/store-data";
import ImageLightbox from "@/components/image-lightbox";

function hasCustomPromoImage(image?: string): boolean {
  const clean = image?.trim() || "";
  return clean.length > 0 && clean !== "/placeholder.svg";
}

function formatDiscountLabel(discount?: string): string {
  const clean = discount?.trim() || "";
  if (!clean) return "";
  if (clean.includes("%")) return `${clean} OFF`;
  return clean;
}

function FeaturedSinglePromotionCard({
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
  const hasImage = hasCustomPromoImage(promo.image);
  const discountLabel = formatDiscountLabel(promo.discount);

  return (
    <Card className="mx-auto max-w-4xl overflow-hidden rounded-2xl border-primary/40 bg-card py-0 shadow-xl">
      <CardContent className="p-5 sm:p-7 md:p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-center">
          {/* Flyer / Visual Box — Full Uncropped Image */}
          {hasImage ? (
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
              className="group relative w-full overflow-hidden rounded-xl border border-border bg-neutral-950/70 flex items-center justify-center cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <img
                src={promo.image}
                alt={promo.title}
                className="w-full h-auto max-h-[520px] object-contain"
              />
              <span className="absolute bottom-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white transition-colors group-hover:border-primary group-hover:bg-primary">
                <Expand className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          ) : (
            <div className="w-full min-h-[260px] sm:min-h-[300px] rounded-xl border border-primary/30 bg-gradient-to-br from-neutral-900 via-card to-primary/15 p-6 flex flex-col items-center justify-center text-center gap-3">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-primary/40 bg-primary/15 text-primary shadow-md">
                <FaGift className="h-7 w-7" aria-hidden="true" />
              </div>
              <Badge className="bg-primary text-primary-foreground px-3 py-1 text-xs font-semibold">
                {discountLabel || promo.badge || "PROMOCIÓN ACTIVA"}
              </Badge>
              <p className="font-serif text-xl sm:text-2xl font-bold text-white">
                {promo.title}
              </p>
              {promo.validUntil && (
                <p className="text-xs sm:text-sm text-neutral-300">
                  {promo.validUntil}
                </p>
              )}
            </div>
          )}

          {/* Promotion Copy & CTAs */}
          <div className="flex flex-col justify-center space-y-4 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <Badge className="bg-primary text-primary-foreground">
                <FaGift className="w-3 h-3 mr-1.5" aria-hidden="true" />
                {promo.badge || "Promoción Destacada"}
              </Badge>
              {discountLabel && (
                <Badge
                  variant="outline"
                  className="border-primary/50 text-primary font-semibold"
                >
                  {discountLabel}
                </Badge>
              )}
            </div>

            <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-white leading-tight">
              {promo.title}
            </h3>

            <p className="text-neutral-200 text-base sm:text-lg leading-relaxed">
              {promo.description}
            </p>

            {typeof promo.originalPrice === "number" &&
              promo.originalPrice > 0 &&
              typeof promo.promoPrice === "number" &&
              promo.promoPrice > 0 && (
                <div className="flex items-center justify-center md:justify-start gap-3">
                  <span className="text-neutral-400 line-through text-base">
                    ${promo.originalPrice.toLocaleString("es-CO")}
                  </span>
                  <span className="text-primary font-bold text-3xl">
                    ${promo.promoPrice.toLocaleString("es-CO")}
                  </span>
                </div>
              )}

            {(promo.validUntil || promo.conditions?.trim()) && (
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-2 text-sm text-neutral-300 pt-1">
                {promo.validUntil && (
                  <span className="inline-flex items-center gap-2">
                    <FaClock className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                    <span>{promo.validUntil}</span>
                  </span>
                )}
                {promo.conditions?.trim() && (
                  <button
                    type="button"
                    onClick={() => onShowConditions(promo)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  >
                    <FaInfoCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    Ver condiciones
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:flex-wrap justify-center md:justify-start gap-3 pt-2">
              <Button
                asChild
                size="lg"
                className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer"
              >
                <a href="#menu">Explorar el menú y pedir</a>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="w-full sm:w-auto border-border bg-background/40 text-white hover:bg-secondary cursor-pointer"
              >
                <a
                  href={buildWhatsAppLink(
                    whatsappPhone,
                    `Hola, quiero aprovechar la promoción: ${promo.title}`,
                  )}
                  target="_blank"
                  rel="noreferrer"
                >
                  <FaWhatsapp className="w-4 h-4 mr-2" aria-hidden="true" />
                  Consultar por WhatsApp
                </a>
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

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
  const hasImage = hasCustomPromoImage(promo.image);
  const discountLabel = formatDiscountLabel(promo.discount);

  return (
    <Card className="group h-full flex flex-col justify-between overflow-hidden rounded-xl border-border/50 bg-card py-0 gap-0 hover:border-primary/50 transition-all duration-300">
      {hasImage ? (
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
          className="relative w-full aspect-[4/3] shrink-0 overflow-hidden rounded-t-xl bg-neutral-950/70 cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          <img
            src={promo.image}
            alt={promo.title}
            className="w-full h-full object-contain"
          />

          <Badge
            className={`absolute top-3 left-3 z-10 inline-flex items-center whitespace-nowrap shadow-md ${badgeColors[promo.badgeColor]}`}
          >
            <FaGift className="w-3 h-3 mr-1 shrink-0" aria-hidden="true" />{" "}
            {promo.badge}
          </Badge>

          {discountLabel && (
            <span className="absolute top-3 right-3 z-10 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground shadow-lg">
              {discountLabel}
            </span>
          )}

          <span className="absolute bottom-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white opacity-90 transition-colors group-hover:border-primary group-hover:bg-primary">
            <Expand className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      ) : (
        <div className="relative w-full aspect-[4/3] shrink-0 overflow-hidden rounded-t-xl bg-gradient-to-br from-neutral-900 via-card to-primary/15 p-5 flex flex-col items-center justify-center text-center gap-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/40 bg-primary/15 text-primary">
            <FaGift className="h-5 w-5" aria-hidden="true" />
          </div>
          <Badge className={badgeColors[promo.badgeColor]}>{promo.badge}</Badge>
          {discountLabel && (
            <span className="text-sm font-bold text-primary">
              {discountLabel}
            </span>
          )}
        </div>
      )}

      <CardContent className="flex flex-1 flex-col justify-between p-6">
        <div>
          <h3 className="font-serif text-xl font-bold text-white mb-2">
            {promo.title}
          </h3>
          <p className="text-neutral-300 text-sm mb-4">{promo.description}</p>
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
          {(promo.validUntil || promo.conditions?.trim()) && (
            <div className="flex items-center justify-between gap-2 text-sm text-neutral-300">
              {promo.validUntil && (
                <div className="flex items-center gap-2 min-w-0">
                  <FaClock
                    className="w-4 h-4 text-primary shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate">{promo.validUntil}</span>
                </div>
              )}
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
          )}

          {/* CTA */}
          <Button
            asChild
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer"
          >
            <a
              href={buildWhatsAppLink(
                whatsappPhone,
                `Hola, quiero aprovechar la promoción: ${promo.title}`,
              )}
              target="_blank"
              rel="noreferrer"
            >
              <FaWhatsapp className="w-4 h-4 mr-2" aria-hidden="true" />{" "}
              Consultar Promoción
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
  const hasBanner =
    featuredBanner.active !== false && featuredBanner.title.trim().length > 0;

  if (!hasBanner && activePromotions.length === 0) {
    return null;
  }

  const birthdayPromoUrl = buildWhatsAppLink(
    settings.whatsappPhone,
    featuredBanner.whatsappMessage ||
      "Hola, quiero reservar una promoción en Antorcha y Carbones y recibir más información.",
  );

  const openPromoLightbox = (image: string, title: string) => {
    if (!hasCustomPromoImage(image)) return;
    setLightboxImage(image);
    setLightboxTitle(title);
    setLightboxOpen(true);
  };

  return (
    <section
      id="promociones"
      className="scroll-mt-20 py-10 md:py-14 h-auto bg-secondary/30"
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
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-white mb-3">
            Promociones <span className="text-primary">Vigentes</span>
          </h2>
          <p className="text-neutral-300 max-w-2xl mx-auto">
            Aprovecha nuestras promociones activas en Antorcha y Carbones al
            hacer tu pedido a domicilio.
          </p>
        </div>

        {/* Featured Promotion Banner (only when explicitly active) */}
        {hasBanner && (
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
              <img
                src={featuredBanner.image || "/img/ceviche.jpg"}
                alt={`Promoción destacada ${featuredBanner.title}`}
                className="w-full h-full object-contain object-right"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background from-10% via-background/85 via-55% to-background/25" />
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
                <h3 className="font-serif text-3xl md:text-4xl font-bold text-white mb-3">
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
                      Consultar Promoción
                    </a>
                  </Button>
                  {featuredBanner.conditions.length > 0 && (
                    <Button
                      type="button"
                      size="lg"
                      variant="outline"
                      onClick={() => setIsConditionsOpen(true)}
                      className="w-full sm:w-auto border-foreground/30 bg-background/40 text-foreground hover:bg-foreground/10 cursor-pointer"
                    >
                      Ver Condiciones
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Active Promotions */}
        {activePromotions.length === 1 && !hasBanner ? (
          <FeaturedSinglePromotionCard
            promo={activePromotions[0]}
            whatsappPhone={settings.whatsappPhone}
            onImageClick={(selected) =>
              openPromoLightbox(selected.image, selected.title)
            }
            onShowConditions={(selected) => setSelectedPromoConditions(selected)}
          />
        ) : (
          activePromotions.length > 0 && (
            <div
              className={`grid gap-6 items-stretch mx-auto ${
                activePromotions.length === 1
                  ? "max-w-md grid-cols-1"
                  : activePromotions.length === 2
                    ? "max-w-4xl grid-cols-1 md:grid-cols-2"
                    : "max-w-6xl grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
              }`}
            >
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
          )
        )}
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
                  {selectedPromoConditions.validUntil}
                  {formatDiscountLabel(selectedPromoConditions.discount)
                    ? ` — ${formatDiscountLabel(selectedPromoConditions.discount)}`
                    : ""}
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
