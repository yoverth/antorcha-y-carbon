"use client";

import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FaArrowRight, FaMinus, FaPlus, FaUtensils, FaWhatsapp } from "react-icons/fa";
import { useCart } from "@/components/cart-provider";
import { useStore } from "@/components/store-provider";
import {
  buildWhatsAppLink,
  formatCOP,
  getProductGallery,
  type PreparacionOption,
  type StoreProduct,
} from "@/lib/store-data";
import { toast } from "@/hooks/use-toast";
import { EXPLORE_FULL_MENU_EVENT, scrollToSection } from "@/lib/utils";
import DishImageCarousel from "@/components/dish-image-carousel";
import DishModalContent from "@/components/dish-modal-layout";
import PreparationSelector from "@/components/preparation-selector";

const DEFAULT_FEATURED_IDS = [
  "pes-trucha",
  "mar-4",
  "esp-cazuela-mariscos",
  "mar-3",
  "pic-antorcha",
  "esp-3",
  "car-res",
];

export default function ChefSelection() {
  const { addToCart } = useCart();
  const { products, settings } = useStore();
  const [selectedDish, setSelectedDish] = useState<StoreProduct | null>(null);
  const [selectedPrep, setSelectedPrep] = useState<PreparacionOption | null>(
    null,
  );
  const [modalSlideIndex, setModalSlideIndex] = useState(0);
  const [cardSlides, setCardSlides] = useState<Record<string, number>>({});
  const [quantity, setQuantity] = useState(1);

  const dishes = useMemo(() => {
    const active = products.filter((item) => item.active !== false);
    const taggedNewBestSellers = active.filter(
      (item) =>
        (item.tag === "Más Vendido" || item.tag === "Imperdible") &&
        !DEFAULT_FEATURED_IDS.includes(item.id),
    );
    const defaultFeatured = DEFAULT_FEATURED_IDS.map((id) =>
      active.find((item) => item.id === id),
    ).filter((item): item is StoreProduct => Boolean(item));
    const otherFeatured = active.filter(
      (item) =>
        item.featured &&
        !DEFAULT_FEATURED_IDS.includes(item.id) &&
        !taggedNewBestSellers.some((t) => t.id === item.id),
    );

    const combined = [
      ...taggedNewBestSellers,
      ...defaultFeatured,
      ...otherFeatured,
    ];
    if (combined.length > 0) return combined.slice(0, 5);
    return active.slice(0, 5);
  }, [products]);

  const openDishModal = (dish: StoreProduct) => {
    setSelectedDish(dish);
    setSelectedPrep(null);
    setModalSlideIndex(cardSlides[dish.id] ?? 0);
    setQuantity(1);
  };

  const closeDishModal = () => {
    setSelectedDish(null);
    setSelectedPrep(null);
  };

  const handleCardKeyDown = (
    event: React.KeyboardEvent,
    dish: StoreProduct,
  ) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openDishModal(dish);
    }
  };

  const selectedDishGallery = useMemo(
    () => (selectedDish ? getProductGallery(selectedDish) : ["/placeholder.svg"]),
    [selectedDish],
  );

  const selectedHasPreps = Boolean(
    selectedDish?.preparaciones && selectedDish.preparaciones.length > 0,
  );

  const selectedUnitPrice = selectedDish
    ? selectedPrep
      ? selectedPrep.precio
      : selectedDish.price > 0
        ? selectedDish.price
        : selectedDish.preparaciones?.[0]?.precio || 0
    : 0;

  const selectedPriceLabel = selectedDish
    ? selectedPrep
      ? formatCOP(selectedPrep.precio)
      : selectedDish.priceDisplay ||
        (selectedUnitPrice > 0
          ? formatCOP(selectedUnitPrice)
          : "Precio por confirmar")
    : "";

  const handleSelectPrep = (prep: PreparacionOption) => {
    setSelectedPrep(prep);
    if (prep.image) {
      const idx = selectedDishGallery.findIndex((img) => img === prep.image);
      if (idx !== -1) setModalSlideIndex(idx);
    }
  };

  const handleAddToCart = () => {
    if (!selectedDish) return;
    if (selectedHasPreps && !selectedPrep) return;

    const itemName = selectedPrep
      ? `${selectedDish.name} - ${selectedPrep.nombre}`
      : selectedDish.name;
    const itemImage =
      selectedPrep?.image ||
      selectedDishGallery[modalSlideIndex] ||
      selectedDishGallery[0];

    addToCart(
      {
        id: selectedPrep ? `${selectedDish.id}-${selectedPrep.nombre}` : selectedDish.id,
        name: itemName,
        dishName: selectedDish.name,
        preparation: selectedPrep?.nombre,
        price: selectedUnitPrice,
        image: itemImage,
      },
      quantity,
    );
    toast({
      title: "Agregado al carrito",
      description: `${quantity} × ${itemName} se sumó a tu pedido.`,
      duration: 3000,
      className: "border-primary/50 bg-card text-foreground",
    });
    closeDishModal();
  };

  const handleExploreFullMenu = () => {
    window.dispatchEvent(new CustomEvent(EXPLORE_FULL_MENU_EVENT));
    scrollToSection("menu");
  };

  if (dishes.length === 0) return null;

  const featuredDish = dishes[0];
  const featuredGallery = getProductGallery(featuredDish);
  const featuredPriceLabel =
    featuredDish.priceDisplay ||
    (featuredDish.price > 0 ? formatCOP(featuredDish.price) : "Por confirmar");

  return (
    <section
      id="carta"
      className="scroll-mt-20 py-8 md:py-12 h-auto bg-secondary/30"
    >
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-6 md:mb-8">
          <div>
            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold mb-2 italic">
              Los Más Vendidos
            </h2>
            <p className="text-muted-foreground">
              Los platos favoritos de nuestros clientes en Antorcha y Carbones.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExploreFullMenu}
            className="group inline-flex w-fit items-center gap-2 text-primary hover:text-primary/80 transition-colors mt-4 md:mt-0 cursor-pointer rounded px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            Explorar menú completo
            <FaArrowRight
              className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Dishes Grid - Bento Style */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Featured Large Card */}
          <Card
            role="button"
            tabIndex={0}
            aria-label={`Ver detalle de ${featuredDish.name}`}
            onClick={() => openDishModal(featuredDish)}
            onKeyDown={(e) => handleCardKeyDown(e, featuredDish)}
            className="md:row-span-2 overflow-hidden group bg-card border-border py-0 gap-0 cursor-pointer hover:border-primary/50 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <CardContent className="p-0 relative h-full min-h-[320px] md:min-h-[456px]">
              <DishImageCarousel
                images={featuredGallery}
                alt={featuredDish.name}
                activeIndex={cardSlides[featuredDish.id] ?? 0}
                onIndexChange={(idx) =>
                  setCardSlides((prev) => ({ ...prev, [featuredDish.id]: idx }))
                }
                zoomMode="hover"
                aspectClassName="h-full min-h-[320px] md:min-h-[456px]"
                compactControls
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/45 to-transparent z-10" />
              <div className="pointer-events-none absolute bottom-0 left-0 right-0 p-6 z-20">
                {featuredDish.tag && (
                  <Badge className="mb-3 bg-primary text-primary-foreground">
                    {featuredDish.tag.toUpperCase()}
                  </Badge>
                )}
                <h3 className="font-serif text-2xl font-bold text-foreground mb-2">
                  {featuredDish.name}
                </h3>
                <p className="text-neutral-300 text-sm mb-4">
                  {featuredDish.descripcion}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-primary text-xl font-bold">
                    {featuredPriceLabel}
                  </span>
                  <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
                    <FaUtensils
                      className="w-4 h-4 text-foreground"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Other Dishes */}
          {dishes.slice(1).map((dish) => {
            const dishGallery = getProductGallery(dish);
            const dishPriceLabel =
              dish.priceDisplay ||
              (dish.price > 0 ? formatCOP(dish.price) : "Por confirmar");

            return (
              <Card
                key={dish.id}
                role="button"
                tabIndex={0}
                aria-label={`Ver detalle de ${dish.name}`}
                onClick={() => openDishModal(dish)}
                onKeyDown={(e) => handleCardKeyDown(e, dish)}
                className="overflow-hidden group bg-card border-border py-0 gap-0 cursor-pointer hover:border-primary/50 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <CardContent className="p-0 relative h-[220px]">
                  <DishImageCarousel
                    images={dishGallery}
                    alt={dish.name}
                    activeIndex={cardSlides[dish.id] ?? 0}
                    onIndexChange={(idx) =>
                      setCardSlides((prev) => ({ ...prev, [dish.id]: idx }))
                    }
                    zoomMode="hover"
                    aspectClassName="h-[220px]"
                    compactControls
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/55 to-transparent z-10" />
                  <div className="pointer-events-none absolute bottom-0 left-0 right-0 p-4 z-20">
                    <h3 className="font-serif text-lg font-bold text-foreground mb-1">
                      {dish.name}
                    </h3>
                    <p className="text-neutral-300 text-xs mb-2 line-clamp-1">
                      {dish.descripcion}
                    </p>
                    <span className="text-primary font-bold">
                      {dishPriceLabel}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Dish Carousel & Quick Add Modal */}
      <Dialog
        open={selectedDish !== null}
        onOpenChange={(open) => {
          if (!open) closeDishModal();
        }}
      >
        {selectedDish && (
          <DishModalContent
            media={
              <DishImageCarousel
                images={selectedDishGallery}
                alt={
                  selectedPrep
                    ? `${selectedDish.name} - ${selectedPrep.nombre}`
                    : selectedDish.name
                }
                activeIndex={modalSlideIndex}
                onIndexChange={setModalSlideIndex}
                zoomMode="click"
                resetKey={`${selectedDish.id}-${selectedPrep?.nombre ?? ""}`}
                aspectClassName="aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:h-full"
                className="rounded-xl border border-border"
              />
            }
            header={
              <DialogHeader className="text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle className="font-serif text-2xl sm:text-3xl font-bold text-foreground">
                    {selectedDish.name}
                  </DialogTitle>
                  {selectedDish.tag && (
                    <Badge className="bg-primary text-primary-foreground">
                      {selectedDish.tag}
                    </Badge>
                  )}
                </div>
              </DialogHeader>
            }
            details={
              <>
                <DialogDescription className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                  {selectedDish.descripcion}
                </DialogDescription>

                {selectedHasPreps && selectedDish.preparaciones && (
                  <PreparationSelector
                    preparaciones={selectedDish.preparaciones}
                    selectedPrep={selectedPrep}
                    onSelect={handleSelectPrep}
                    helperText="Selecciona una preparación para confirmar el precio exacto."
                  />
                )}
              </>
            }
            actions={
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <span className="text-2xl lg:text-3xl font-bold text-primary">
                      {selectedPriceLabel}
                    </span>
                    {quantity > 1 && selectedUnitPrice > 0 && (
                      <p className="text-xs text-muted-foreground">
                        Subtotal ({quantity}):{" "}
                        {formatCOP(selectedUnitPrice * quantity)}
                      </p>
                    )}
                  </div>

                  {/* Quantity Selector (- 1 +) */}
                  <div className="flex items-center justify-between sm:justify-start gap-3 rounded-lg border border-border bg-background px-3 py-1.5 w-fit">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Disminuir cantidad"
                      disabled={quantity <= 1}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="h-8 w-8 text-foreground hover:bg-secondary"
                    >
                      <FaMinus className="w-3 h-3" aria-hidden="true" />
                    </Button>
                    <span className="w-6 text-center font-semibold text-foreground tabular-nums">
                      {quantity}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Aumentar cantidad"
                      onClick={() => setQuantity((q) => q + 1)}
                      className="h-8 w-8 text-foreground hover:bg-secondary"
                    >
                      <FaPlus className="w-3 h-3" aria-hidden="true" />
                    </Button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    type="button"
                    disabled={
                      (selectedHasPreps && !selectedPrep) ||
                      selectedUnitPrice <= 0
                    }
                    onClick={handleAddToCart}
                    className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground py-5 text-sm sm:text-base font-semibold cursor-pointer disabled:opacity-50"
                  >
                    <FaPlus className="w-4 h-4 mr-2" aria-hidden="true" /> Agregar
                  </Button>
                  <Button
                    asChild
                    className="w-full sm:w-auto bg-[#25D366] hover:bg-[#25D366]/90 text-white py-5 cursor-pointer"
                  >
                    <a
                      href={buildWhatsAppLink(
                        settings.whatsappPhone,
                        selectedUnitPrice > 0
                          ? `Hola, quiero pedir:\n- ${quantity} × ${
                              selectedPrep
                                ? `${selectedDish.name} - ${selectedPrep.nombre}`
                                : selectedDish.name
                            } (${formatCOP(selectedUnitPrice * quantity)})`
                          : `Hola, quiero consultar el precio y pedir:\n- ${selectedDish.name}`,
                      )}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <FaWhatsapp className="w-4 h-4 mr-2" aria-hidden="true" />{" "}
                      WhatsApp
                    </a>
                  </Button>
                </div>
              </div>
            }
          />
        )}
      </Dialog>
    </section>
  );
}
