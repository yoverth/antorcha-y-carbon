"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  INITIAL_SITE_SETTINGS,
  INITIAL_STORE_STATE,
  SODA_GRATIS_PROMO_ID,
  deriveCategoryShortName,
  sanitizeWhatsappPhone,
  toCategorySlug,
  type FeaturedBannerConfig,
  type SiteSettings,
  type StoreCategoryMeta,
  type StoreProduct,
  type StorePromotion,
  type StoreState,
} from "@/lib/store-data";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import {
  deleteCategoryInSupabase,
  deleteProductInSupabase,
  deletePromotionInSupabase,
  ensureSodaPromotionMigrationInSupabase,
  fetchStoreFromSupabase,
  importInitialCatalogToSupabase,
  saveCategoryInSupabase,
  saveFeaturedBannerInSupabase,
  saveProductInSupabase,
  savePromotionInSupabase,
  saveSettingsInSupabase,
  updateCategoryActiveInSupabase,
  updateProductActiveInSupabase,
  updatePromotionActiveInSupabase,
} from "@/lib/supabase-store";
import { toast } from "@/hooks/use-toast";

interface RemoteCounts {
  categorias: number;
  productos: number;
  promociones: number;
  hasConfiguracion: boolean;
}

interface StoreContextValue {
  categories: StoreCategoryMeta[];
  products: StoreProduct[];
  promotions: StorePromotion[];
  featuredBanner: FeaturedBannerConfig;
  settings: SiteSettings;
  hydrated: boolean;
  isLoading: boolean;
  supabaseError: string | null;
  categoriesTableAvailable: boolean;
  needsPromoMigration: boolean;
  remoteCounts: RemoteCounts;
  refreshStore: () => Promise<void>;
  migratePromotionsToSodaOnly: () => Promise<boolean>;
  addCategory: (
    category: Omit<StoreCategoryMeta, "id" | "slug"> & {
      id?: string;
      slug?: string;
    },
  ) => Promise<boolean>;
  updateCategory: (
    id: string,
    updates: Partial<StoreCategoryMeta>,
  ) => Promise<boolean>;
  deleteCategory: (id: string) => Promise<boolean>;
  toggleCategoryActive: (id: string) => Promise<boolean>;
  addProduct: (product: Omit<StoreProduct, "id">) => Promise<boolean>;
  updateProduct: (
    id: string,
    updates: Partial<StoreProduct>,
  ) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<boolean>;
  toggleProductActive: (id: string) => Promise<boolean>;
  addPromotion: (promo: Omit<StorePromotion, "id">) => Promise<boolean>;
  updatePromotion: (
    id: string,
    updates: Partial<StorePromotion>,
  ) => Promise<boolean>;
  deletePromotion: (id: string) => Promise<boolean>;
  togglePromotionActive: (id: string) => Promise<boolean>;
  updateFeaturedBanner: (
    updates: Partial<FeaturedBannerConfig>,
  ) => Promise<boolean>;
  updateSettings: (updates: Partial<SiteSettings>) => Promise<boolean>;
  resetSettingsToDefaults: () => Promise<boolean>;
  importCatalogToSupabase: () => Promise<boolean>;
  resetStoreToDefaults: () => Promise<boolean>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function buildUniqueCategorySlug(
  name: string,
  existingSlugs: Set<string>,
  preferredSlug?: string,
): string {
  const base =
    toCategorySlug(preferredSlug || name) || "categoria";
  if (!existingSlugs.has(base)) return base;
  let suffix = 2;
  while (existingSlugs.has(`${base}-${suffix}`)) {
    suffix += 1;
  }
  return `${base}-${suffix}`;
}

function sortCategories(list: StoreCategoryMeta[]): StoreCategoryMeta[] {
  return [...list].sort((a, b) => a.sortOrder - b.sortOrder);
}

function normalizeProduct(raw: StoreProduct): StoreProduct {
  const images =
    Array.isArray(raw.images) && raw.images.length > 0
      ? raw.images.filter((src) => typeof src === "string" && src.trim().length > 0)
      : [raw.image || "/placeholder.svg"];

  return {
    ...raw,
    images: images.length > 0 ? images : ["/placeholder.svg"],
    image: images[0] || raw.image || "/placeholder.svg",
    active: typeof raw.active === "boolean" ? raw.active : true,
  };
}

function showErrorToast(title: string, error: unknown) {
  const message =
    error instanceof Error ? error.message : "Error inesperado con Supabase.";
  toast({
    title,
    description: message,
    variant: "destructive",
  });
}

/**
 * Global store provider backed by Supabase (PostgreSQL, Storage, Auth, Realtime).
 */
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(INITIAL_STORE_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);
  const [supabaseError, setSupabaseError] = useState<string | null>(null);
  const [categoriesTableAvailable, setCategoriesTableAvailable] =
    useState(true);
  const [needsPromoMigration, setNeedsPromoMigration] = useState(false);
  const [remoteCounts, setRemoteCounts] = useState<RemoteCounts>({
    categorias: INITIAL_STORE_STATE.categories.length,
    productos: INITIAL_STORE_STATE.products.length,
    promociones: INITIAL_STORE_STATE.promotions.length,
    hasConfiguracion: true,
  });

  const refreshStore = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setHydrated(true);
      setIsLoading(false);
      return;
    }

    try {
      const {
        state: fetchedState,
        remoteCounts: counts,
        categoriesTableAvailable: hasCatTable,
        needsPromoMigration: pendingPromoMigration,
      } = await fetchStoreFromSupabase();
      setState(fetchedState);
      setRemoteCounts(counts);
      setCategoriesTableAvailable(hasCatTable);
      setNeedsPromoMigration(pendingPromoMigration);
      setSupabaseError(null);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo conectar con Supabase.";
      setSupabaseError(message);
    } finally {
      setHydrated(true);
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshStore();
  }, [refreshStore]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const channel = supabase
      .channel("antorcha-store-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "categorias" },
        () => {
          void refreshStore();
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "productos" },
        () => {
          void refreshStore();
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "configuracion" },
        () => {
          void refreshStore();
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "promociones" },
        () => {
          void refreshStore();
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [refreshStore]);

  const addCategory = async (
    categoryInput: Omit<StoreCategoryMeta, "id" | "slug"> & {
      id?: string;
      slug?: string;
    },
  ): Promise<boolean> => {
    const cleanName = categoryInput.name.trim();
    const existingSlugs = new Set(
      (remoteCounts.categorias === 0 ? [] : state.categories).map(
        (cat) => cat.slug,
      ),
    );
    const slug = buildUniqueCategorySlug(
      cleanName,
      existingSlugs,
      categoryInput.slug,
    );
    const newCategory: StoreCategoryMeta = {
      id: categoryInput.id?.trim() || crypto.randomUUID(),
      slug,
      name: cleanName,
      shortName:
        categoryInput.shortName?.trim() || deriveCategoryShortName(cleanName),
      icon: categoryInput.icon?.trim() || "utensils",
      sortOrder:
        typeof categoryInput.sortOrder === "number"
          ? categoryInput.sortOrder
          : state.categories.length + 1,
      active: categoryInput.active !== false,
    };

    try {
      await saveCategoryInSupabase(newCategory);
      setState((prev) => ({
        ...prev,
        categories: sortCategories([
          ...(remoteCounts.categorias === 0 ? [] : prev.categories),
          newCategory,
        ]),
      }));
      setRemoteCounts((prev) => ({
        ...prev,
        categorias: prev.categorias + 1,
      }));
      setCategoriesTableAvailable(true);
      return true;
    } catch (error) {
      showErrorToast("Error al guardar categoría", error);
      return false;
    }
  };

  const updateCategory = async (
    id: string,
    updates: Partial<StoreCategoryMeta>,
  ): Promise<boolean> => {
    const existing = state.categories.find((cat) => cat.id === id);
    if (!existing) return false;

    const cleanName = updates.name?.trim() || existing.name;
    const updatedCategory: StoreCategoryMeta = {
      ...existing,
      ...updates,
      id: existing.id,
      slug: updates.slug?.trim() || existing.slug,
      name: cleanName,
      shortName:
        updates.shortName !== undefined
          ? updates.shortName.trim() || deriveCategoryShortName(cleanName)
          : existing.shortName || deriveCategoryShortName(cleanName),
      icon:
        updates.icon !== undefined
          ? updates.icon.trim() || existing.icon
          : existing.icon,
      sortOrder:
        typeof updates.sortOrder === "number"
          ? updates.sortOrder
          : existing.sortOrder,
      active:
        typeof updates.active === "boolean" ? updates.active : existing.active,
    };

    try {
      await saveCategoryInSupabase(updatedCategory);
      setState((prev) => ({
        ...prev,
        categories: sortCategories(
          prev.categories.map((cat) => (cat.id === id ? updatedCategory : cat)),
        ),
      }));
      setCategoriesTableAvailable(true);
      return true;
    } catch (error) {
      showErrorToast("Error al actualizar categoría", error);
      return false;
    }
  };

  const deleteCategory = async (id: string): Promise<boolean> => {
    try {
      await deleteCategoryInSupabase(id);
      setState((prev) => ({
        ...prev,
        categories: prev.categories.filter((cat) => cat.id !== id),
      }));
      setRemoteCounts((prev) => ({
        ...prev,
        categorias: Math.max(0, prev.categorias - 1),
      }));
      return true;
    } catch (error) {
      showErrorToast("Error al eliminar categoría", error);
      return false;
    }
  };

  const toggleCategoryActive = async (id: string): Promise<boolean> => {
    const current = state.categories.find((cat) => cat.id === id);
    if (!current) return false;
    const nextActive = !current.active;

    try {
      await updateCategoryActiveInSupabase(id, nextActive);
      setState((prev) => ({
        ...prev,
        categories: prev.categories.map((cat) =>
          cat.id === id ? { ...cat, active: nextActive } : cat,
        ),
      }));
      return true;
    } catch (error) {
      showErrorToast("Error al cambiar estado de categoría", error);
      return false;
    }
  };

  const addProduct = async (
    productInput: Omit<StoreProduct, "id">,
  ): Promise<boolean> => {
    const newProduct = normalizeProduct({
      ...productInput,
      id: `prod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    });

    try {
      await saveProductInSupabase(newProduct, 0);
      setState((prev) => ({
        ...prev,
        products: [newProduct, ...prev.products],
      }));
      setRemoteCounts((prev) => ({
        ...prev,
        productos: prev.productos + 1,
      }));
      return true;
    } catch (error) {
      showErrorToast("Error al guardar producto", error);
      return false;
    }
  };

  const updateProduct = async (
    id: string,
    updates: Partial<StoreProduct>,
  ): Promise<boolean> => {
    const existingIndex = state.products.findIndex((item) => item.id === id);
    if (existingIndex === -1) return false;

    const updatedProduct = normalizeProduct({
      ...state.products[existingIndex],
      ...updates,
    });

    try {
      await saveProductInSupabase(updatedProduct, existingIndex);
      setState((prev) => ({
        ...prev,
        products: prev.products.map((item) =>
          item.id === id ? updatedProduct : item,
        ),
      }));
      return true;
    } catch (error) {
      showErrorToast("Error al actualizar producto", error);
      return false;
    }
  };

  const deleteProduct = async (id: string): Promise<boolean> => {
    try {
      await deleteProductInSupabase(id);
      setState((prev) => ({
        ...prev,
        products: prev.products.filter((item) => item.id !== id),
      }));
      setRemoteCounts((prev) => ({
        ...prev,
        productos: Math.max(0, prev.productos - 1),
      }));
      return true;
    } catch (error) {
      showErrorToast("Error al eliminar producto", error);
      return false;
    }
  };

  const toggleProductActive = async (id: string): Promise<boolean> => {
    const current = state.products.find((item) => item.id === id);
    if (!current) return false;
    const nextActive = !current.active;

    try {
      await updateProductActiveInSupabase(id, nextActive);
      setState((prev) => ({
        ...prev,
        products: prev.products.map((item) =>
          item.id === id ? { ...item, active: nextActive } : item,
        ),
      }));
      return true;
    } catch (error) {
      showErrorToast("Error al cambiar disponibilidad", error);
      return false;
    }
  };

  const migratePromotionsToSodaOnly = useCallback(async (): Promise<boolean> => {
    try {
      await ensureSodaPromotionMigrationInSupabase();
      await refreshStore();
      return true;
    } catch (error) {
      showErrorToast("Error al sincronizar promociones", error);
      return false;
    }
  }, [refreshStore]);

  const addPromotion = async (
    promoInput: Omit<StorePromotion, "id">,
  ): Promise<boolean> => {
    const newPromo: StorePromotion = {
      ...promoInput,
      id: `promo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };

    try {
      if (needsPromoMigration) {
        await ensureSodaPromotionMigrationInSupabase();
        setNeedsPromoMigration(false);
      }
      await savePromotionInSupabase(newPromo, state.promotions.length);
      setState((prev) => ({
        ...prev,
        promotions: [...prev.promotions, newPromo],
      }));
      setRemoteCounts((prev) => ({
        ...prev,
        promociones: prev.promociones + 1,
      }));
      return true;
    } catch (error) {
      showErrorToast("Error al crear promoción", error);
      return false;
    }
  };

  const updatePromotion = async (
    id: string,
    updates: Partial<StorePromotion>,
  ): Promise<boolean> => {
    const existingIndex = state.promotions.findIndex((p) => p.id === id);
    if (existingIndex === -1) return false;

    const updatedPromo: StorePromotion = {
      ...state.promotions[existingIndex],
      ...updates,
    };

    try {
      if (needsPromoMigration) {
        await ensureSodaPromotionMigrationInSupabase();
        setNeedsPromoMigration(false);
      }
      const sortOrder = id === SODA_GRATIS_PROMO_ID ? -2 : existingIndex;
      await savePromotionInSupabase(updatedPromo, sortOrder);
      setState((prev) => ({
        ...prev,
        promotions: prev.promotions.map((promo) =>
          promo.id === id ? updatedPromo : promo,
        ),
      }));
      return true;
    } catch (error) {
      showErrorToast("Error al actualizar promoción", error);
      return false;
    }
  };

  const deletePromotion = async (id: string): Promise<boolean> => {
    try {
      if (needsPromoMigration) {
        await ensureSodaPromotionMigrationInSupabase();
        setNeedsPromoMigration(false);
      }
      await deletePromotionInSupabase(id);
      setState((prev) => ({
        ...prev,
        promotions: prev.promotions.filter((promo) => promo.id !== id),
      }));
      setRemoteCounts((prev) => ({
        ...prev,
        promociones: Math.max(0, prev.promociones - 1),
      }));
      return true;
    } catch (error) {
      showErrorToast("Error al eliminar promoción", error);
      return false;
    }
  };

  const togglePromotionActive = async (id: string): Promise<boolean> => {
    const current = state.promotions.find((promo) => promo.id === id);
    if (!current) return false;
    const nextActive = !current.active;

    try {
      if (needsPromoMigration) {
        await ensureSodaPromotionMigrationInSupabase();
        setNeedsPromoMigration(false);
      }
      if (id === SODA_GRATIS_PROMO_ID) {
        await savePromotionInSupabase({ ...current, active: nextActive }, -2);
      } else {
        await updatePromotionActiveInSupabase(id, nextActive);
      }
      setState((prev) => ({
        ...prev,
        promotions: prev.promotions.map((promo) =>
          promo.id === id ? { ...promo, active: nextActive } : promo,
        ),
      }));
      return true;
    } catch (error) {
      showErrorToast("Error al actualizar promoción", error);
      return false;
    }
  };

  const updateFeaturedBanner = async (
    updates: Partial<FeaturedBannerConfig>,
  ): Promise<boolean> => {
    const nextBanner: FeaturedBannerConfig = {
      ...state.featuredBanner,
      ...updates,
    };

    try {
      await saveFeaturedBannerInSupabase(nextBanner);
      setState((prev) => ({
        ...prev,
        featuredBanner: nextBanner,
      }));
      return true;
    } catch (error) {
      showErrorToast("Error al actualizar banner", error);
      return false;
    }
  };

  const updateSettings = async (
    updates: Partial<SiteSettings>,
  ): Promise<boolean> => {
    const nextWhatsapp =
      typeof updates.whatsappPhone === "string"
        ? sanitizeWhatsappPhone(updates.whatsappPhone) ||
          state.settings.whatsappPhone
        : state.settings.whatsappPhone;

    const nextSettings: SiteSettings = {
      ...state.settings,
      ...updates,
      whatsappPhone: nextWhatsapp,
    };

    try {
      await saveSettingsInSupabase(nextSettings);
      setState((prev) => ({
        ...prev,
        settings: nextSettings,
      }));
      setRemoteCounts((prev) => ({
        ...prev,
        hasConfiguracion: true,
      }));
      return true;
    } catch (error) {
      showErrorToast("Error al guardar configuración", error);
      return false;
    }
  };

  const resetSettingsToDefaults = async (): Promise<boolean> => {
    try {
      await saveSettingsInSupabase(INITIAL_SITE_SETTINGS);
      setState((prev) => ({
        ...prev,
        settings: INITIAL_SITE_SETTINGS,
      }));
      return true;
    } catch (error) {
      showErrorToast("Error al restaurar configuración", error);
      return false;
    }
  };

  const importCatalogToSupabase = async (): Promise<boolean> => {
    try {
      await importInitialCatalogToSupabase({
        seedCategories: remoteCounts.categorias === 0,
        seedProducts: remoteCounts.productos === 0,
        seedPromotions: false,
        seedConfig: !remoteCounts.hasConfiguracion,
        replaceExisting: false,
      });
      await refreshStore();
      return true;
    } catch (error) {
      showErrorToast("Error al importar datos a Supabase", error);
      return false;
    }
  };

  const resetStoreToDefaults = async (): Promise<boolean> => {
    try {
      await importInitialCatalogToSupabase({
        seedCategories: true,
        seedProducts: true,
        seedPromotions: false,
        seedConfig: true,
        replaceExisting: true,
      });
      await refreshStore();
      return true;
    } catch (error) {
      showErrorToast("Error al restaurar catálogo en Supabase", error);
      return false;
    }
  };

  return (
    <StoreContext.Provider
      value={{
        categories: state.categories,
        products: state.products,
        promotions: state.promotions,
        featuredBanner: state.featuredBanner,
        settings: state.settings,
        hydrated,
        isLoading,
        supabaseError,
        categoriesTableAvailable,
        needsPromoMigration,
        remoteCounts,
        refreshStore,
        migratePromotionsToSodaOnly,
        addCategory,
        updateCategory,
        deleteCategory,
        toggleCategoryActive,
        addProduct,
        updateProduct,
        deleteProduct,
        toggleProductActive,
        addPromotion,
        updatePromotion,
        deletePromotion,
        togglePromotionActive,
        updateFeaturedBanner,
        updateSettings,
        resetSettingsToDefaults,
        importCatalogToSupabase,
        resetStoreToDefaults,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return context;
}
