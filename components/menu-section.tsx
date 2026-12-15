"use client";

import { useEffect, useMemo, useState } from "react";
import { useCart, type AddCartItemInput } from "@/components/cart-provider";
import { useStore } from "@/components/store-provider";
import {
  STORE_CATEGORIES,
  buildWhatsAppLink,
  formatCOP,
  getProductGallery,
  type PreparacionOption,
  type ProductTag,
  type StoreProduct,
} from "@/lib/store-data";
import { toast } from "@/hooks/use-toast";
import { EXPLORE_FULL_MENU_EVENT } from "@/lib/utils";
import DishImageCarousel from "@/components/dish-image-carousel";
import DishModalContent from "@/components/dish-modal-layout";
import PreparationSelector from "@/components/preparation-selector";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FaFire,
  FaFish,
  FaLeaf,
  FaPlus,
  FaStar,
  FaUtensils,
  FaWhatsapp,
} from "react-icons/fa";
import { GiMeat } from "react-icons/gi";
import { MdRestaurantMenu } from "react-icons/md";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  carta: <MdRestaurantMenu className="w-4 h-4" aria-hidden="true" />,
  almuerzos: <FaUtensils className="w-4 h-4" aria-hidden="true" />,
  especiales: <FaStar className="w-4 h-4" aria-hidden="true" />,
  pescados: <FaFish className="w-4 h-4" aria-hidden="true" />,
  mariscos: <FaFish className="w-4 h-4" aria-hidden="true" />,
  picadas: <GiMeat className="w-4 h-4" aria-hidden="true" />,
  "menu-dia": <MdRestaurantMenu className="w-4 h-4" aria-hidden="true" />,
  corrientes: <FaUtensils className="w-4 h-4" aria-hidden="true" />,
  parrilla: <FaFire className="w-4 h-4" aria-hidden="true" />,
  chuletas: <GiMeat className="w-4 h-4" aria-hidden="true" />,
  principios: <FaLeaf className="w-4 h-4" aria-hidden="true" />,
};

function renderTagBadge(tag?: ProductTag) {
  if (!tag) return null;

  if (tag === "Nuevo") {
    return (
      <Badge className="absolute top-3 left-3 z-20 bg-accent text-accent-foreground">
        Nuevo
      </Badge>
    );
  }

  if (tag === "Más Vendido") {
    return (
      <Badge className="absolute top-3 left-3 z-20 bg-accent text-accent-foreground">
        <FaStar className="w-3 h-3 mr-1" aria-hidden="true" /> Más Vendido
      </Badge>
    );
  }

  if (tag === "Imperdible") {
    return (
      <Badge className="absolute top-3 left-3 z-20 bg-primary text-primary-foreground">
        <FaFire className="w-3 h-3 mr-1" aria-hidden="true" /> Imperdible
      </Badge>
    );
  }

  return (
    <Badge className="absolute top-3 left-3 z-20 bg-primary text-primary-foreground">
      <FaStar className="w-3 h-3 mr-1" aria-hidden="true" /> {tag}
    </Badge>
  );
}

function MenuItemCard({
  item,
  onAddToCart,
}: {
  item: StoreProduct;
  onAddToCart: (cartItem: AddCartItemInput) => void;
}) {
  const { settings } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedPrep, setSelectedPrep] = useState<PreparacionOption | null>(
    null,
  );
  const [cardSlideIndex, setCardSlideIndex] = useState(0);
  const [modalSlideIndex, setModalSlideIndex] = useState(0);

  const galleryImages = useMemo(() => getProductGallery(item), [item]);
  const hasPreparaciones = Boolean(
    item.preparaciones && item.preparaciones.length > 0,
  );

  const baseMinPrice = useMemo(() => {
    if (hasPreparaciones && item.preparaciones) {
      const prices = item.preparaciones
        .map((p) => p.precio)
        .filter((p) => p > 0);
      if (prices.length > 0) return Math.min(...prices);
    }
    return item.price;
  }, [hasPreparaciones, item.preparaciones, item.price]);

  const cardPriceLabel =
    item.priceDisplay?.trim() ||
    (hasPreparaciones && baseMinPrice > 0
      ? `Desde ${formatCOP(baseMinPrice)}`
      : item.price > 0
        ? formatCOP(item.price)
        : "Precio por confirmar");

  const hasConfirmedPrice = item.price > 0 || baseMinPrice > 0;
  const activePrice = selectedPrep ? selectedPrep.precio : item.price || baseMinPrice;
  const modalPriceLabel = selectedPrep
    ? formatCOP(selectedPrep.precio)
    : cardPriceLabel;

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      setModalSlideIndex(cardSlideIndex);
    } else {
      setSelectedPrep(null);
    }
  };

  const handleSelectPreparation = (prep: PreparacionOption) => {
    setSelectedPrep(prep);
    if (prep.image) {
      const targetIndex = galleryImages.findIndex((img) => img === prep.image);
      if (targetIndex !== -1) {
        setModalSlideIndex(targetIndex);
      }
    }
  };

  const handleCardQuickAdd = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (hasPreparaciones) {
      setSelectedPrep(null);
      setModalSlideIndex(cardSlideIndex);
      setIsOpen(true);
      return;
    }
    onAddToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      image: galleryImages[0],
    });
  };

  const handleModalAdd = () => {
    if (hasPreparaciones && !selectedPrep) return;
    onAddToCart({
      id: selectedPrep ? `${item.id}-${selectedPrep.nombre}` : item.id,
      name: selectedPrep ? `${item.name} - ${selectedPrep.nombre}` : item.name,
      price: activePrice,
      image: selectedPrep?.image || galleryImages[modalSlideIndex] || galleryImages[0],
    });
    setIsOpen(false);
  };

  const whatsappText = hasConfirmedPrice
    ? selectedPrep
      ? `Hola, quiero pedir:\n- ${item.name} - ${selectedPrep.nombre} - ${formatCOP(
          selectedPrep.precio,
        )}`
      : `Hola, quiero pedir:\n- ${item.name} - ${cardPriceLabel}`
    : `Hola, quiero consultar el precio y pedir:\n- ${item.name}`;

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <Card
        role="button"
        tabIndex={0}
        aria-label={`Ver detalle de ${item.name}`}
        onClick={() => handleOpenChange(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleOpenChange(true);
          }
        }}
        className="group cursor-pointer overflow-hidden border-border/50 bg-card py-0 gap-0 hover:border-primary/50 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
      >
        <div className="relative aspect-4/3 overflow-hidden">
          <DishImageCarousel
            images={galleryImages}
            alt={item.name}
            activeIndex={cardSlideIndex}
            onIndexChange={setCardSlideIndex}
            zoomMode="hover"
            aspectClassName="aspect-4/3"
            compactControls
          />
          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-background via-background/55 to-transparent z-10" />
          <div className="pointer-events-none">{renderTagBadge(item.tag)}</div>

          <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-20">
            <h3 className="font-serif text-lg font-semibold text-foreground mb-1">
              {item.name}
            </h3>
            <p className="text-neutral-300 text-xs mb-2 line-clamp-2">
              {item.descripcion}
            </p>
            <div className="flex items-center justify-between gap-2">
              <p
                className={`text-primary font-bold ${
                  hasConfirmedPrice ? "text-xl" : "text-sm"
                }`}
              >
                {cardPriceLabel}
              </p>
              {hasConfirmedPrice && (
                <Button
                  type="button"
                  size="sm"
                  onClick={handleCardQuickAdd}
                  className="pointer-events-auto h-8 px-2.5 text-xs bg-primary hover:bg-primary/90 text-primary-foreground shrink-0 cursor-pointer"
                >
                  <FaPlus className="w-3 h-3 mr-1" aria-hidden="true" /> Agregar
                </Button>
              )}
            </div>
          </div>
        </div>
      </Card>

      <DishModalContent
        media={
          <DishImageCarousel
            images={galleryImages}
            alt={selectedPrep ? `${item.name} - ${selectedPrep.nombre}` : item.name}
            activeIndex={modalSlideIndex}
            onIndexChange={setModalSlideIndex}
            zoomMode="click"
            resetKey={`${isOpen}-${selectedPrep?.nombre ?? ""}`}
            aspectClassName="aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:h-full"
            className="rounded-xl border border-border"
          />
        }
        header={
          <DialogHeader className="text-left">
            <div className="flex flex-wrap items-center gap-2">
              <DialogTitle className="font-serif text-2xl sm:text-3xl font-bold text-foreground">
                {item.name}
              </DialogTitle>
              {item.subcategoria && (
                <Badge
                  variant="outline"
                  className="text-xs border-primary/50 text-primary"
                >
                  {item.subcategoria}
                </Badge>
              )}
              {item.tag && (
                <Badge className="text-xs bg-primary/15 text-primary border border-primary/30">
                  {item.tag}
                </Badge>
              )}
            </div>
          </DialogHeader>
        }
        details={
          <>
            <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
              {item.descripcion}
            </p>

            {hasPreparaciones && item.preparaciones && (
              <PreparationSelector
                preparaciones={item.preparaciones}
                selectedPrep={selectedPrep}
                onSelect={handleSelectPreparation}
              />
            )}
          </>
        }
        actions={
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-2xl lg:text-3xl font-bold text-primary">
              {modalPriceLabel}
            </span>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {hasConfirmedPrice ? (
                <Button
                  type="button"
                  disabled={hasPreparaciones && !selectedPrep}
                  onClick={handleModalAdd}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <FaPlus className="w-4 h-4 mr-2" aria-hidden="true" /> Agregar
                </Button>
              ) : (
                <Button
                  disabled
                  className="bg-primary/50 text-primary-foreground cursor-not-allowed"
                >
                  Por confirmar
                </Button>
              )}
              <Button
                asChild
                className="w-full sm:w-auto bg-[#25D366] hover:bg-[#25D366]/90 text-white cursor-pointer"
              >
                <a
                  href={buildWhatsAppLink(settings.whatsappPhone, whatsappText)}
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
    </Dialog>
  );
}

export default function MenuSection() {
  const [activeTab, setActiveTab] = useState("todos");
  const { products } = useStore();
  const { addToCart } = useCart();

  useEffect(() => {
    const handleResetToAll = () => {
      setActiveTab("todos");
    };
    window.addEventListener(EXPLORE_FULL_MENU_EVENT, handleResetToAll);
    return () => {
      window.removeEventListener(EXPLORE_FULL_MENU_EVENT, handleResetToAll);
    };
  }, []);

  const activeProducts = useMemo(
    () => products.filter((item) => item.active !== false),
    [products],
  );

  const handleAddItem = (cartItem: AddCartItemInput) => {
    addToCart(cartItem);
    toast({
      title: "Agregado al carrito",
      description: `${cartItem.name} se sumó a tu pedido.`,
      duration: 3000,
      className: "border-primary/50 bg-card text-foreground",
    });
  };

  return (
    <section id="menu" className="scroll-mt-20 py-8 md:py-12 h-auto bg-background">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-6 md:mb-8">
          <Badge
            variant="outline"
            className="mb-3 border-primary/50 text-primary"
          >
            <MdRestaurantMenu className="w-4 h-4 mr-2" aria-hidden="true" />{" "}
            NUESTRA CARTA
          </Badge>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-3">
            Menú <span className="text-primary">Completo</span>
          </h2>
          <p className="text-neutral-300 max-w-2xl mx-auto">
            Descubre todos nuestros platos, preparados con ingredientes
            seleccionados y el sabor tradicional de la brasa nariñense.
          </p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full flex flex-wrap justify-center gap-2 bg-transparent h-auto p-2 mb-6">
            <TabsTrigger
              value="todos"
              className="flex items-center gap-2 px-6 py-3 rounded-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground border border-border data-[state=active]:border-primary transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <MdRestaurantMenu className="w-4 h-4" aria-hidden="true" />
              <span>Todos</span>
            </TabsTrigger>

            {STORE_CATEGORIES.map((category) => (
              <TabsTrigger
                key={category.id}
                value={category.id}
                className="flex items-center gap-2 px-6 py-3 rounded-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground border border-border data-[state=active]:border-primary transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                {CATEGORY_ICONS[category.id] || (
                  <MdRestaurantMenu className="w-4 h-4" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">{category.name}</span>
                <span className="sm:hidden">{category.shortName}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="todos" className="mt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {activeProducts.map((item) => (
                <MenuItemCard
                  key={item.id}
                  item={item}
                  onAddToCart={handleAddItem}
                />
              ))}
            </div>
          </TabsContent>

          {STORE_CATEGORIES.map((category) => {
            const categoryItems = activeProducts.filter(
              (item) => item.categoryId === category.id,
            );
            return (
              <TabsContent
                key={category.id}
                value={category.id}
                className="mt-0"
              >
                {categoryItems.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    No hay platos disponibles en esta categoría por el momento.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {categoryItems.map((item) => (
                      <MenuItemCard
                        key={item.id}
                        item={item}
                        onAddToCart={handleAddItem}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>
            );
          })}
        </Tabs>
      </div>
    </section>
  );
}
