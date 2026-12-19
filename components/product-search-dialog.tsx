"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { useStore } from "@/components/store-provider";
import {
  getCategoryMeta,
  getProductGallery,
  getProductPriceInfo,
  type StoreProduct,
} from "@/lib/store-data";
import {
  OPEN_PRODUCT_FROM_SEARCH_EVENT,
  PENDING_SEARCH_PRODUCT_STORAGE_KEY,
  normalizeSearchText,
} from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

interface ProductSearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const QUICK_SEARCH_CHIPS = [
  "Pescados",
  "Carnes",
  "Camarones",
  "Picadas",
  "Almuerzos",
];

/**
 * Modal de búsqueda rápida en tiempo real sobre los platos activos de Supabase.
 */
export default function ProductSearchDialog({
  open,
  onOpenChange,
}: ProductSearchDialogProps) {
  const { categories, products, isLoading } = useStore();
  const pathname = usePathname();
  const router = useRouter();

  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const suppressCloseAutoFocusRef = useRef(false);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }

    suppressCloseAutoFocusRef.current = false;
    const frameId = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => cancelAnimationFrame(frameId);
  }, [open]);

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
        const resolvedCat = getCategoryMeta(item.categoryId, categories);
        if (resolvedCat && inactiveCategorySlugs.has(resolvedCat.slug)) {
          return false;
        }
        return true;
      }),
    [products, categories, inactiveCategorySlugs],
  );

  const normalizedQuery = useMemo(() => normalizeSearchText(query), [query]);

  const filteredResults = useMemo(() => {
    if (!normalizedQuery) {
      const featured = activeProducts.filter(
        (item) =>
          item.featured ||
          item.tag === "Más Vendido" ||
          item.tag === "Popular" ||
          item.tag === "Imperdible",
      );
      const fallback = featured.length > 0 ? featured : activeProducts;
      return fallback.slice(0, 6);
    }

    const tokens = normalizedQuery.split(/\s+/).filter(Boolean);

    const scored: { product: StoreProduct; score: number }[] = [];

    for (const product of activeProducts) {
      const category = getCategoryMeta(product.categoryId, categories);
      const nameNorm = normalizeSearchText(product.name);
      const descNorm = normalizeSearchText(product.descripcion || "");
      const catNorm = normalizeSearchText(
        [category?.name, category?.shortName, product.subcategoria, product.categoryId]
          .filter(Boolean)
          .join(" "),
      );
      const combined = `${nameNorm} ${catNorm} ${descNorm}`;

      if (!tokens.every((token) => combined.includes(token))) {
        continue;
      }

      let score = 0;
      if (nameNorm.startsWith(normalizedQuery)) score += 5;
      else if (nameNorm.includes(normalizedQuery)) score += 3;
      if (catNorm.includes(normalizedQuery)) score += 2;
      if (tokens.every((t) => nameNorm.includes(t))) score += 2;

      scored.push({ product, score });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.map((entry) => entry.product);
  }, [activeProducts, normalizedQuery]);

  const handleSelectProduct = (product: StoreProduct) => {
    suppressCloseAutoFocusRef.current = true;
    onOpenChange(false);

    if (pathname === "/") {
      window.dispatchEvent(
        new CustomEvent(OPEN_PRODUCT_FROM_SEARCH_EVENT, {
          detail: {
            productId: product.id,
            categoryId: product.categoryId,
          },
        }),
      );
      return;
    }

    try {
      sessionStorage.setItem(
        PENDING_SEARCH_PRODUCT_STORAGE_KEY,
        JSON.stringify({ id: product.id, ts: Date.now() }),
      );
    } catch {
      // Ignora restricciones de almacenamiento privado.
    }
    router.push("/");
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && filteredResults.length > 0) {
      event.preventDefault();
      const firstResult = resultsRef.current?.querySelector<HTMLButtonElement>(
        "button[data-search-result='true']",
      );
      firstResult?.focus();
    }
  };

  const handleResultKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const buttons = resultsRef.current?.querySelectorAll<HTMLButtonElement>(
      "button[data-search-result='true']",
    );
    if (!buttons || buttons.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = buttons[index + 1];
      if (next) next.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (index === 0) {
        inputRef.current?.focus();
      } else {
        buttons[index - 1]?.focus();
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          inputRef.current?.focus();
        }}
        onCloseAutoFocus={(event) => {
          if (suppressCloseAutoFocusRef.current) {
            event.preventDefault();
            suppressCloseAutoFocusRef.current = false;
          }
        }}
        className="top-4 sm:top-16 translate-y-0 w-[calc(100%-1.5rem)] max-w-2xl sm:max-w-2xl bg-card border-border/90 text-foreground p-0 gap-0 overflow-hidden rounded-xl shadow-2xl"
      >
        <DialogTitle className="sr-only">Buscar platos en el menú</DialogTitle>
        <DialogDescription className="sr-only">
          Busca platos por nombre, descripción o categoría y selecciona uno para ver su detalle.
        </DialogDescription>

        {/* Search Input Header */}
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-border bg-background/85 focus-within:border-primary/80 transition-colors">
          <Search
            className="w-4 h-4 sm:w-5 sm:h-5 text-primary shrink-0"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Buscar platos, pescados, parrilla..."
            aria-label="Buscar platos, pescados, parrilla..."
            autoComplete="off"
            spellCheck={false}
            className="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-foreground placeholder:text-neutral-400 outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
          />

          {query.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="text-xs font-medium text-neutral-300 hover:text-foreground px-2 py-1 rounded-md hover:bg-secondary/70 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              Limpiar
            </button>
          )}

          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Cerrar buscador"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-border/70 bg-card/70 text-neutral-300 hover:text-foreground hover:bg-secondary hover:border-primary/50 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Quick Chips when empty */}
        {!normalizedQuery && (
          <div className="px-4 pt-3 pb-1 border-b border-border/50 bg-background/40">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              <span className="text-[11px] font-medium text-neutral-400 shrink-0 mr-1">
                Sugerencias:
              </span>
              {QUICK_SEARCH_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    setQuery(chip);
                    inputRef.current?.focus();
                  }}
                  className="shrink-0 whitespace-nowrap rounded-full border border-border bg-card px-2.5 py-1 text-xs text-neutral-200 hover:border-primary hover:text-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results Container */}
        <div
          ref={resultsRef}
          className="max-h-[62dvh] sm:max-h-[58vh] overflow-y-auto p-3 sm:p-4 space-y-2"
        >
          <div className="flex items-center justify-between px-1 pb-1 text-xs text-neutral-400">
            <span>
              {normalizedQuery
                ? `${filteredResults.length} ${
                    filteredResults.length === 1 ? "resultado" : "resultados"
                  }`
                : "Platos destacados del menú"}
            </span>
            <span className="hidden sm:inline text-[11px] text-neutral-400">
              Presiona Esc para cerrar
            </span>
          </div>

          {isLoading && activeProducts.length === 0 ? (
            <div className="py-10 text-center text-sm text-neutral-300">
              Cargando platos del menú...
            </div>
          ) : filteredResults.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-3">
              <p className="text-sm sm:text-base text-neutral-300">
                No encontramos platos que coincidan con{" "}
                <span className="font-semibold text-foreground">
                  &ldquo;{query.trim()}&rdquo;
                </span>
                .
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                className="inline-flex items-center justify-center rounded-full border border-primary/50 bg-primary/15 px-4 py-1.5 text-xs font-medium text-primary hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                Ver sugerencias del menú
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredResults.map((product, index) => {
                const gallery = getProductGallery(product);
                const categoryMeta = getCategoryMeta(
                  product.categoryId,
                  categories,
                );
                const categoryLabel =
                  categoryMeta?.name || product.subcategoria || "Menú";
                const { priceLabel, hasConfirmedPrice } =
                  getProductPriceInfo(product);

                return (
                  <button
                    key={product.id}
                    type="button"
                    data-search-result="true"
                    onClick={() => handleSelectProduct(product)}
                    onKeyDown={(event) => handleResultKeyDown(event, index)}
                    className="w-full flex items-center gap-3 p-2.5 rounded-xl border border-border/60 bg-background/75 hover:bg-secondary/70 hover:border-primary/60 text-left transition-all cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  >
                    <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border border-border/70 bg-secondary/40 shrink-0">
                      <Image
                        src={gallery[0] || "/placeholder.svg"}
                        alt={product.name}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <span className="font-serif font-semibold text-sm sm:text-base text-foreground group-hover:text-primary transition-colors truncate">
                          {product.name}
                        </span>
                        <Badge
                          variant="outline"
                          className="text-[10px] sm:text-[11px] px-2 py-0 h-5 border-primary/40 text-primary bg-primary/10 shrink-0"
                        >
                          {categoryLabel}
                        </Badge>
                      </div>
                      {product.descripcion && (
                        <p className="text-xs text-neutral-400 line-clamp-1 mt-0.5">
                          {product.descripcion}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0 pl-1">
                      <div className="text-right">
                        <span
                          className={`font-bold text-primary whitespace-nowrap ${
                            hasConfirmedPrice
                              ? "text-sm sm:text-base"
                              : "text-xs"
                          }`}
                        >
                          {priceLabel}
                        </span>
                      </div>
                      <ArrowRight
                        className="w-4 h-4 text-neutral-400 group-hover:text-primary group-hover:translate-x-0.5 transition-all hidden sm:block"
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
