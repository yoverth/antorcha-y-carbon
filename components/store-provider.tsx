"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  INITIAL_FEATURED_BANNER,
  INITIAL_SITE_SETTINGS,
  INITIAL_STORE_STATE,
  sanitizeWhatsappPhone,
  type FeaturedBannerConfig,
  type SiteSettings,
  type StoreProduct,
  type StorePromotion,
  type StoreState,
} from "@/lib/store-data";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import {
  deleteProductInSupabase,
  deletePromotionInSupabase,
  fetchStoreFromSupabase,
  importInitialCatalogToSupabase,
  saveFeaturedBannerInSupabase,
  saveProductInSupabase,
  savePromotionInSupabase,
  saveSettingsInSupabase,
  updateProductActiveInSupabase,
  updatePromotionActiveInSupabase,
} from "@/lib/supabase-store";
import { toast } from "@/hooks/use-toast";

interface RemoteCounts {
  productos: number;
  promociones: number;
  hasConfiguracion: boolean;
}

interface StoreContextValue {
  products: StoreProduct[];
  promotions: StorePromotion[];
  featuredBanner: FeaturedBannerConfig;
  settings: SiteSettings;
  hydrated: boolean;
  isLoading: boolean;
  supabaseError: string | null;
  remoteCounts: RemoteCounts;
  refreshStore: () => Promise<void>;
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
  const [remoteCounts, setRemoteCounts] = useState<RemoteCounts>({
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
      const { state: fetchedState, remoteCounts: counts } =
        await fetchStoreFromSupabase();
      setState(fetchedState);
      setRemoteCounts(counts);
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
        { event: "*", schema: "public", table: "productos" },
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
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "configuracion" },
        () => {
          void refreshStore();
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [refreshStore]);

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

  const addPromotion = async (
    promoInput: Omit<StorePromotion, "id">,
  ): Promise<boolean> => {
    const newPromo: StorePromotion = {
      ...promoInput,
      id: `promo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };

    try {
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
      await savePromotionInSupabase(updatedPromo, existingIndex);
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
      await updatePromotionActiveInSupabase(id, nextActive);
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
        seedProducts: remoteCounts.productos === 0,
        seedPromotions: remoteCounts.promociones === 0,
        seedConfig: !remoteCounts.hasConfiguracion,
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
        seedProducts: true,
        seedPromotions: true,
        seedConfig: true,
      });
      await saveFeaturedBannerInSupabase(INITIAL_FEATURED_BANNER);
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
        products: state.products,
        promotions: state.promotions,
        featuredBanner: state.featuredBanner,
        settings: state.settings,
        hydrated,
        isLoading,
        supabaseError,
        remoteCounts,
        refreshStore,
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
