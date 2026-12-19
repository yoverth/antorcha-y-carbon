"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bike, CupSoda, Flame, Layers, PlusCircle, Shell, Star, Sun, Utensils } from "lucide-react";
import { useCart, type AddCartItemInput } from "@/components/cart-provider";
import { useStore } from "@/components/store-provider";
import {
  buildWhatsAppLink,
  doesProductBelongToCategory,
  formatCOP,
  getCategoryMeta,
  getProductGallery,
  getProductPriceInfo,
  type PreparacionOption,
  type ProductTag,
  type StoreCategoryMeta,
  type StoreProduct,
} from "@/lib/store-data";
import { toast } from "@/hooks/use-toast";
import {
  EXPLORE_FULL_MENU_EVENT,
  OPEN_PRODUCT_FROM_SEARCH_EVENT,
  PENDING_SEARCH_PRODUCT_STORAGE_KEY,
} from "@/lib/utils";
import DishImageCarousel from "@/components/dish-image-carousel";
import DishModalContent from "@/components/dish-modal-layout";
import PreparationSelector from "@/components/preparation-selector";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogDescription,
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

const CATEGORY_ICON_CLASS = "w-3.5 h-3.5 size-3.5 md:w-4 md:h-4 md:size-4";

const ICON_BY_KEY: Record<string, React.ReactNode> = {
  star: <Star className={CATEGORY_ICON_CLASS} aria-hidden="true" />,
  fish: <FaFish className={CATEGORY_ICON_CLASS} aria-hidden="true" />,
  shell: <Shell className={CATEGORY_ICON_CLASS} aria-hidden="true" />,
  flame: <Flame className={CATEGORY_ICON_CLASS} aria-hidden="true" />,
  beef: <GiMeat className={CATEGORY_ICON_CLASS} aria-hidden="true" />,
  utensils: <Utensils className={CATEGORY_ICON_CLASS} aria-hidden="true" />,
  layers: <Layers className={CATEGORY_ICON_CLASS} aria-hidden="true" />,
  sun: <Sun className={CATEGORY_ICON_CLASS} aria-hidden="true" />,
  "plus-circle": (
    <PlusCircle className={CATEGORY_ICON_CLASS} aria-hidden="true" />
  ),
  "cup-soda": <CupSoda className={CATEGORY_ICON_CLASS} aria-hidden="true" />,
};

function getCategoryIcon(category: StoreCategoryMeta): React.ReactNode {
  if (category.icon && ICON_BY_KEY[category.icon]) {
    return ICON_BY_KEY[category.icon];
  }
  const text = `${category.id} ${category.name}`.toLowerCase();
  if (text.includes("espec")) return ICON_BY_KEY.star;
  if (text.includes("pesc")) return ICON_BY_KEY.fish;
  if (text.includes("camar") || text.includes("marisc")) return ICON_BY_KEY.shell;
  if (text.includes("arroz")) return ICON_BY_KEY.flame;
  if (text.includes("carne") || text.includes("parril") || text.includes("asado")) {
    return ICON_BY_KEY.beef;
  }
  if (text.includes("chulet")) return ICON_BY_KEY.utensils;
  if (text.includes("picad")) return ICON_BY_KEY.layers;
  if (text.includes("almuer")) return ICON_BY_KEY.sun;
  if (text.includes("bebid") || text.includes("jugo") || text.includes("licor")) {
    return ICON_BY_KEY["cup-soda"];
  }
  if (text.includes("salsa") || text.includes("adicion") || text.includes("princip")) {
    return ICON_BY_KEY["plus-circle"];
  }
  return <MdRestaurantMenu className={CATEGORY_ICON_CLASS} aria-hidden="true" />;
}

const CATEGORY_TRIGGER_CLASS =
  "flex-none shrink-0 w-auto h-auto whitespace-nowrap flex items-center gap-1.5 md:gap-2 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm rounded-full border border-border bg-card/60 text-neutral-200 dark:text-neutral-200 hover:bg-secondary/80 hover:text-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:border-primary dark:data-[state=active]:bg-primary dark:data-[state=active]:text-primary-foreground dark:data-[state=active]:border-primary transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500";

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
  slideIndex,
  onSlideChange,
  onOpenModal,
  onAddToCart,
}: {
  item: StoreProduct;
  slideIndex: number;
  onSlideChange: (idx: number) => void;
  onOpenModal: (item: StoreProduct) => void;
  onAddToCart: (cartItem: AddCartItemInput) => void;
}) {
  const galleryImages = useMemo(() => getProductGallery(item), [item]);
  const { hasPreparaciones, priceLabel, hasConfirmedPrice } = useMemo(
    () => getProductPriceInfo(item),
    [item],
  );

  const handleCardQuickAdd = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (hasPreparaciones) {
      onOpenModal(item);
      return;
    }
    onAddToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      image: galleryImages[0],
    });
  };

  return (
    <Card
      role="button"
      tabIndex={0}
      aria-label={`Ver detalle de ${item.name}`}
      onClick={() => onOpenModal(item)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpenModal(item);
        }
      }}
      className="group cursor-pointer overflow-hidden border-border/50 bg-card py-0 gap-0 hover:border-primary/50 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
    >
      <div className="relative aspect-4/3 overflow-hidden">
        <DishImageCarousel
          images={galleryImages}
          alt={item.name}
          activeIndex={slideIndex}
          onIndexChange={onSlideChange}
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
              {priceLabel}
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
  );
}

export default function MenuSection() {
  const [activeTab, setActiveTab] = useState("todos");
  const { categories, products, settings, hydrated } = useStore();
  const { addToCart } = useCart();

  const [selectedDish, setSelectedDish] = useState<StoreProduct | null>(null);
  const [selectedPrep, setSelectedPrep] = useState<PreparacionOption | null>(
    null,
  );
  const [modalSlideIndex, setModalSlideIndex] = useState(0);
  const [cardSlides, setCardSlides] = useState<Record<string, number>>({});

  const gridRef = useRef<HTMLDivElement | null>(null);
  const tabsListRef = useRef<HTMLDivElement | null>(null);
  const prevActiveTabRef = useRef("todos");
  const pendingSearchOpenCleanupRef = useRef<(() => void) | null>(null);

  const activeCategories = useMemo(
    () =>
      [...categories]
        .filter((cat) => cat.active !== false)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const inactiveCategorySlugs = useMemo(
    () =>
      new Set(
        categories
          .filter((cat) => cat.active === false)
          .map((cat) => cat.slug),
      ),
    [categories],
  );

  const activeProducts = useMemo(
    () =>
      products.filter((item) => {
        if (item.active === false) return false;
        const resolvedCategory = getCategoryMeta(item.categoryId, categories);
        if (
          resolvedCategory &&
          inactiveCategorySlugs.has(resolvedCategory.slug)
        ) {
          return false;
        }
        return true;
      }),
    [products, categories, inactiveCategorySlugs],
  );

  useEffect(() => {
    if (
      activeTab !== "todos" &&
      !activeCategories.some((cat) => cat.slug === activeTab)
    ) {
      setActiveTab("todos");
    }
  }, [activeCategories, activeTab]);

  const centerCategoryPill = useCallback((categoryId: string) => {
    const list = tabsListRef.current;
    if (!list || list.scrollWidth <= list.clientWidth) return;

    const pill = list.querySelector<HTMLElement>(
      `[data-category-id="${categoryId}"]`,
    );
    if (!pill) return;

    const targetLeft = pill.offsetLeft - (list.clientWidth - pill.clientWidth) / 2;
    list.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: "smooth",
    });
  }, []);

  const scrollToProductsGrid = useCallback(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        gridRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    });
  }, []);

  const openDishModal = useCallback(
    (dish: StoreProduct) => {
      setSelectedDish(dish);
      setSelectedPrep(null);
      setModalSlideIndex(cardSlides[dish.id] ?? 0);
    },
    [cardSlides],
  );

  const closeDishModal = useCallback(() => {
    setSelectedDish(null);
    setSelectedPrep(null);
  }, []);

  const openDishFromSearch = useCallback(
    (product: StoreProduct) => {
      if (pendingSearchOpenCleanupRef.current) {
        pendingSearchOpenCleanupRef.current();
        pendingSearchOpenCleanupRef.current = null;
      }

      const matchedCategory = getCategoryMeta(
        product.categoryId,
        activeCategories,
      );
      const targetTab = matchedCategory ? matchedCategory.slug : "todos";
      setActiveTab(targetTab);

      let cancelled = false;
      let startTimer: number | undefined;
      let fallbackTimer: number | undefined;
      let scrollEndHandler: (() => void) | undefined;

      const cleanup = () => {
        cancelled = true;
        if (startTimer !== undefined) window.clearTimeout(startTimer);
        if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
        if (scrollEndHandler) {
          window.removeEventListener("scrollend", scrollEndHandler);
        }
      };
      pendingSearchOpenCleanupRef.current = cleanup;

      // Esperar a que el modal de búsqueda libere el bloqueo de scroll y el tab se renderice.
      startTimer = window.setTimeout(() => {
        if (cancelled) return;
        centerCategoryPill(targetTab);

        const gridEl = gridRef.current;
        if (!gridEl) {
          openDishModal(product);
          return;
        }

        const distance = Math.abs(gridEl.getBoundingClientRect().top - 96);
        const prefersReducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;

        gridEl.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start",
        });

        const finishAndOpen = () => {
          if (cancelled) return;
          cleanup();
          pendingSearchOpenCleanupRef.current = null;
          openDishModal(product);
        };

        if (distance < 24 || prefersReducedMotion) {
          fallbackTimer = window.setTimeout(finishAndOpen, 60);
          return;
        }

        scrollEndHandler = () => finishAndOpen();
        window.addEventListener("scrollend", scrollEndHandler, { once: true });
        fallbackTimer = window.setTimeout(finishAndOpen, 550);
      }, 70);
    },
    [activeCategories, centerCategoryPill, openDishModal],
  );

  useEffect(() => {
    return () => {
      pendingSearchOpenCleanupRef.current?.();
    };
  }, []);

  useEffect(() => {
    const handleResetToAll = () => {
      setActiveTab("todos");
    };
    window.addEventListener(EXPLORE_FULL_MENU_EVENT, handleResetToAll);
    return () => {
      window.removeEventListener(EXPLORE_FULL_MENU_EVENT, handleResetToAll);
    };
  }, []);

  useEffect(() => {
    const handleOpenFromSearch = (event: Event) => {
      const customEvent = event as CustomEvent<{
        productId?: string;
        categoryId?: string;
      }>;
      const productId = customEvent.detail?.productId;
      if (!productId) return;

      const found =
        activeProducts.find((item) => item.id === productId) ||
        products.find((item) => item.id === productId);
      if (found) {
        openDishFromSearch(found);
      }
    };

    window.addEventListener(
      OPEN_PRODUCT_FROM_SEARCH_EVENT,
      handleOpenFromSearch,
    );
    return () => {
      window.removeEventListener(
        OPEN_PRODUCT_FROM_SEARCH_EVENT,
        handleOpenFromSearch,
      );
    };
  }, [activeProducts, products, openDishFromSearch]);

  useEffect(() => {
    let raw: string | null = null;
    try {
      raw = sessionStorage.getItem(PENDING_SEARCH_PRODUCT_STORAGE_KEY);
    } catch {
      return;
    }
    if (!raw) return;

    let parsed: { id?: string; ts?: number } | null = null;
    try {
      parsed = JSON.parse(raw) as { id?: string; ts?: number };
    } catch {
      sessionStorage.removeItem(PENDING_SEARCH_PRODUCT_STORAGE_KEY);
      return;
    }

    if (
      !parsed?.id ||
      typeof parsed.ts !== "number" ||
      Date.now() - parsed.ts > 15000
    ) {
      sessionStorage.removeItem(PENDING_SEARCH_PRODUCT_STORAGE_KEY);
      return;
    }

    const match = activeProducts.find((item) => item.id === parsed?.id);
    if (match) {
      sessionStorage.removeItem(PENDING_SEARCH_PRODUCT_STORAGE_KEY);
      openDishFromSearch(match);
    } else if (hydrated) {
      sessionStorage.removeItem(PENDING_SEARCH_PRODUCT_STORAGE_KEY);
    }
  }, [activeProducts, hydrated, openDishFromSearch]);

  const handleCategoryValueChange = (value: string) => {
    setActiveTab(value);
    centerCategoryPill(value);
    scrollToProductsGrid();
  };

  const handleCategoryTriggerClick = (categoryId: string) => {
    if (prevActiveTabRef.current === categoryId) {
      centerCategoryPill(categoryId);
      scrollToProductsGrid();
    }
  };

  const handleAddItem = (cartItem: AddCartItemInput) => {
    addToCart(cartItem);
    toast({
      title: "Agregado al carrito",
      description: `${cartItem.name} se sumó a tu pedido.`,
      duration: 3000,
      className: "border-primary/50 bg-card text-foreground",
    });
  };

  const selectedGallery = useMemo(
    () => (selectedDish ? getProductGallery(selectedDish) : ["/placeholder.svg"]),
    [selectedDish],
  );

  const selectedPriceInfo = useMemo(
    () =>
      selectedDish
        ? getProductPriceInfo(selectedDish)
        : {
            hasPreparaciones: false,
            baseMinPrice: 0,
            priceLabel: "",
            hasConfirmedPrice: false,
          },
    [selectedDish],
  );

  const activePrice = selectedDish
    ? selectedPrep
      ? selectedPrep.precio
      : selectedDish.price || selectedPriceInfo.baseMinPrice
    : 0;

  const modalPriceLabel = selectedPrep
    ? formatCOP(selectedPrep.precio)
    : selectedPriceInfo.priceLabel;

  const handleSelectPreparation = (prep: PreparacionOption) => {
    setSelectedPrep(prep);
    if (prep.image) {
      const targetIndex = selectedGallery.findIndex((img) => img === prep.image);
      if (targetIndex !== -1) {
        setModalSlideIndex(targetIndex);
      }
    }
  };

  const handleModalAdd = () => {
    if (!selectedDish) return;
    if (selectedPriceInfo.hasPreparaciones && !selectedPrep) return;

    handleAddItem({
      id: selectedPrep ? `${selectedDish.id}-${selectedPrep.nombre}` : selectedDish.id,
      name: selectedPrep
        ? `${selectedDish.name} - ${selectedPrep.nombre}`
        : selectedDish.name,
      dishName: selectedDish.name,
      preparation: selectedPrep?.nombre,
      price: activePrice,
      image:
        selectedPrep?.image ||
        selectedGallery[modalSlideIndex] ||
        selectedGallery[0],
    });
    closeDishModal();
  };

  const whatsappText = selectedDish
    ? selectedPriceInfo.hasConfirmedPrice
      ? selectedPrep
        ? `Hola, quiero pedir:\n- ${selectedDish.name} - ${selectedPrep.nombre} - ${formatCOP(
            selectedPrep.precio,
          )}`
        : `Hola, quiero pedir:\n- ${selectedDish.name} - ${selectedPriceInfo.priceLabel}`
      : `Hola, quiero consultar el precio y pedir:\n- ${selectedDish.name}`
    : "";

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
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 text-xs sm:text-sm font-medium text-primary">
            <Bike className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Carta disponible para pedidos a Domicilio</span>
          </div>
        </div>

        {/* Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={handleCategoryValueChange}
          className="w-full min-w-0"
        >
          <TabsList
            ref={tabsListRef}
            className="w-full flex flex-nowrap justify-start overflow-x-auto gap-2 pb-2 px-2 pt-1 scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:flex-wrap md:justify-center md:overflow-visible md:p-2 bg-transparent h-auto mb-6"
          >
            <TabsTrigger
              value="todos"
              data-category-id="todos"
              onMouseDown={() => {
                prevActiveTabRef.current = activeTab;
              }}
              onClick={() => handleCategoryTriggerClick("todos")}
              className={CATEGORY_TRIGGER_CLASS}
            >
              <MdRestaurantMenu
                className={CATEGORY_ICON_CLASS}
                aria-hidden="true"
              />
              <span>Todos</span>
            </TabsTrigger>

            {activeCategories.map((category) => (
              <TabsTrigger
                key={category.id}
                value={category.slug}
                data-category-id={category.slug}
                onMouseDown={() => {
                  prevActiveTabRef.current = activeTab;
                }}
                onClick={() => handleCategoryTriggerClick(category.slug)}
                className={CATEGORY_TRIGGER_CLASS}
              >
                {getCategoryIcon(category)}
                <span className="hidden sm:inline">{category.name}</span>
                <span className="sm:hidden">{category.shortName}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Products Grid Container */}
          <div id="grid-productos" ref={gridRef} className="scroll-mt-24">
            <TabsContent value="todos" className="mt-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {activeProducts.map((item) => (
                  <MenuItemCard
                    key={item.id}
                    item={item}
                    slideIndex={cardSlides[item.id] ?? 0}
                    onSlideChange={(idx) =>
                      setCardSlides((prev) => ({ ...prev, [item.id]: idx }))
                    }
                    onOpenModal={openDishModal}
                    onAddToCart={handleAddItem}
                  />
                ))}
              </div>
            </TabsContent>

            {activeCategories.map((category) => {
              const categoryItems = activeProducts.filter((item) =>
                doesProductBelongToCategory(
                  item.categoryId,
                  category,
                  categories,
                ),
              );
              return (
                <TabsContent
                  key={category.id}
                  value={category.slug}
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
                          slideIndex={cardSlides[item.id] ?? 0}
                          onSlideChange={(idx) =>
                            setCardSlides((prev) => ({
                              ...prev,
                              [item.id]: idx,
                            }))
                          }
                          onOpenModal={openDishModal}
                          onAddToCart={handleAddItem}
                        />
                      ))}
                    </div>
                  )}
                </TabsContent>
              );
            })}
          </div>
        </Tabs>
      </div>

      {/* Dish Detail Modal */}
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
                images={selectedGallery}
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
                  {selectedDish.subcategoria && (
                    <Badge
                      variant="outline"
                      className="text-xs border-primary/50 text-primary"
                    >
                      {selectedDish.subcategoria}
                    </Badge>
                  )}
                  {selectedDish.tag && (
                    <Badge className="text-xs bg-primary/15 text-primary border border-primary/30">
                      {selectedDish.tag}
                    </Badge>
                  )}
                </div>
              </DialogHeader>
            }
            details={
              <>
                <DialogDescription className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                  {selectedDish.descripcion}
                </DialogDescription>

                {selectedPriceInfo.hasPreparaciones &&
                  selectedDish.preparaciones && (
                    <PreparationSelector
                      preparaciones={selectedDish.preparaciones}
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
                  {selectedPriceInfo.hasConfirmedPrice ? (
                    <Button
                      type="button"
                      disabled={
                        selectedPriceInfo.hasPreparaciones && !selectedPrep
                      }
                      onClick={handleModalAdd}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <FaPlus className="w-4 h-4 mr-2" aria-hidden="true" />{" "}
                      Agregar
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
                      href={buildWhatsAppLink(
                        settings.whatsappPhone,
                        whatsappText,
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
