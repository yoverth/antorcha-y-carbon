import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import {
  INITIAL_CATEGORIES,
  INITIAL_FEATURED_BANNER,
  INITIAL_PRODUCTS,
  INITIAL_PROMOTIONS,
  INITIAL_SITE_SETTINGS,
  SODA_GRATIS_PROMO_ID,
  deriveCategoryShortName,
  getCategoryMeta,
  sanitizeWhatsappPhone,
  toCategorySlug,
  type FeaturedBannerConfig,
  type PreparacionOption,
  type ProductTag,
  type SiteSettings,
  type StoreCategoryMeta,
  type StoreProduct,
  type StorePromotion,
  type StoreState,
} from "@/lib/store-data";

export const MENU_IMAGES_BUCKET = "imagenes-menu";
export const FEATURED_BANNER_ROW_ID = "banner-destacado";

export interface FetchedSupabaseStore {
  state: StoreState;
  remoteCounts: {
    categorias: number;
    productos: number;
    promociones: number;
    hasConfiguracion: boolean;
  };
  categoriesTableAvailable: boolean;
  needsPromoMigration: boolean;
}

interface CategoriaRow {
  id: string;
  slug?: string | null;
  nombre?: string | null;
  name?: string | null;
  short_name?: string | null;
  icono?: string | null;
  sort_order: number | null;
  activa?: boolean | null;
  active?: boolean | null;
}

interface ProductoRow {
  id: string;
  name: string;
  descripcion: string | null;
  category_id: string;
  subcategoria: string | null;
  price: number | null;
  price_display: string | null;
  image: string | null;
  images: unknown;
  preparaciones: unknown;
  tag: string | null;
  featured: boolean | null;
  active: boolean | null;
  sort_order: number | null;
}

interface PromocionRow {
  id: string;
  is_banner: boolean | null;
  title: string;
  description: string | null;
  discount: string | null;
  original_price: number | null;
  promo_price: number | null;
  image: string | null;
  valid_until: string | null;
  badge: string | null;
  badge_color: string | null;
  conditions: string | null;
  banner_meta: unknown;
  active: boolean | null;
  sort_order: number | null;
}

interface ConfiguracionRow {
  id: number;
  whatsapp_phone: string | null;
  floating_whatsapp_message: string | null;
  address: string | null;
  city_reference: string | null;
  schedule: string | null;
  phone_1: string | null;
  phone_2: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  tiktok_url: string | null;
  razon_social?: string | null;
  nit?: string | null;
  correo_legal?: string | null;
}

function isMissingTableError(error: {
  code?: string;
  message?: string;
} | null): boolean {
  if (!error) return false;
  const code = error.code || "";
  const msg = (error.message || "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table") ||
    msg.includes("schema cache")
  );
}

function parseJsonArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function mapRowToCategory(row: CategoriaRow, index: number): StoreCategoryMeta {
  const cleanName = row.nombre?.trim() || row.name?.trim() || "Categoría";
  const cleanSlug = row.slug?.trim() || toCategorySlug(cleanName) || row.id;
  const active =
    typeof row.activa === "boolean"
      ? row.activa
      : typeof row.active === "boolean"
        ? row.active
        : true;
  return {
    id: row.id,
    slug: cleanSlug,
    name: cleanName,
    shortName: row.short_name?.trim() || deriveCategoryShortName(cleanName),
    icon: row.icono?.trim() || undefined,
    sortOrder: typeof row.sort_order === "number" ? row.sort_order : index + 1,
    active,
  };
}

function mapCategoryToRow(category: StoreCategoryMeta) {
  const cleanName = category.name.trim();
  const cleanSlug = category.slug?.trim() || toCategorySlug(cleanName) || category.id;
  return {
    id: category.id,
    nombre: cleanName,
    slug: cleanSlug,
    icono: category.icon?.trim() || "utensils",
    sort_order: typeof category.sortOrder === "number" ? category.sortOrder : 0,
    activa: category.active !== false,
  };
}

function mapRowToProduct(row: ProductoRow): StoreProduct {
  const rawImages = parseJsonArray<string>(row.images).filter(
    (src) => typeof src === "string" && src.trim().length > 0,
  );
  const primaryImage = row.image?.trim() || rawImages[0] || "/placeholder.svg";
  const images = rawImages.length > 0 ? rawImages : [primaryImage];

  const rawPreps = parseJsonArray<PreparacionOption>(row.preparaciones).filter(
    (prep) =>
      prep && typeof prep.nombre === "string" && prep.nombre.trim().length > 0,
  );

  return {
    id: row.id,
    name: row.name,
    descripcion: row.descripcion || "",
    categoryId: row.category_id,
    subcategoria: row.subcategoria || undefined,
    price: typeof row.price === "number" ? row.price : 0,
    priceDisplay: row.price_display || undefined,
    image: images[0] || primaryImage,
    images,
    preparaciones: rawPreps.length > 0 ? rawPreps : undefined,
    tag: (row.tag as ProductTag) || undefined,
    featured: Boolean(row.featured),
    active: typeof row.active === "boolean" ? row.active : true,
  };
}

function mapProductToRow(product: StoreProduct, sortOrder = 0) {
  const images =
    product.images.length > 0
      ? product.images
      : [product.image || "/placeholder.svg"];

  return {
    id: product.id,
    name: product.name,
    descripcion: product.descripcion,
    category_id: product.categoryId,
    subcategoria: product.subcategoria || null,
    price: product.price,
    price_display: product.priceDisplay || null,
    image: images[0],
    images,
    preparaciones: product.preparaciones || [],
    tag: product.tag || null,
    featured: Boolean(product.featured),
    active: product.active !== false,
    sort_order: sortOrder,
    updated_at: new Date().toISOString(),
  };
}

const LEGACY_LEGAL_NAME = "Antorcha & Carbón";
const LEGACY_FLOATING_WHATSAPP_MSG =
  "¡Hola, Antorcha & Carbón! 👋 Vengo desde su página web y me gustaría hacer un pedido o consultar sobre el menú de hoy.";
const LEGACY_BANNER_CONDITIONS_INTRO =
  "Revisa los términos aplicables para disfrutar tu beneficio de cumpleaños en Antorcha & Carbón.";

function mapRowToBanner(row: PromocionRow): FeaturedBannerConfig {
  const meta =
    row.banner_meta && typeof row.banner_meta === "object"
      ? (row.banner_meta as Partial<FeaturedBannerConfig>)
      : {};

  const rawConditionsIntro =
    typeof meta.conditionsIntro === "string"
      ? meta.conditionsIntro.trim()
      : "";

  return {
    active: typeof row.active === "boolean" ? row.active : true,
    badge: row.badge || INITIAL_FEATURED_BANNER.badge,
    title: row.title || INITIAL_FEATURED_BANNER.title,
    description: row.description || INITIAL_FEATURED_BANNER.description,
    image: row.image || INITIAL_FEATURED_BANNER.image,
    whatsappMessage:
      typeof meta.whatsappMessage === "string"
        ? meta.whatsappMessage
        : INITIAL_FEATURED_BANNER.whatsappMessage,
    conditionsIntro:
      !rawConditionsIntro ||
      rawConditionsIntro === LEGACY_BANNER_CONDITIONS_INTRO
        ? INITIAL_FEATURED_BANNER.conditionsIntro
        : rawConditionsIntro,
    conditions: Array.isArray(meta.conditions)
      ? meta.conditions.filter((line): line is string => typeof line === "string")
      : INITIAL_FEATURED_BANNER.conditions,
  };
}

function mapBannerToRow(banner: FeaturedBannerConfig) {
  return {
    id: FEATURED_BANNER_ROW_ID,
    is_banner: true,
    title: banner.title,
    description: banner.description,
    discount: "ESPECIAL",
    original_price: null,
    promo_price: null,
    image: banner.image,
    valid_until: "Cumpleaños",
    badge: banner.badge,
    badge_color: "primary",
    conditions: null,
    banner_meta: {
      whatsappMessage: banner.whatsappMessage,
      conditionsIntro: banner.conditionsIntro,
      conditions: banner.conditions,
    },
    active: banner.active !== false,
    sort_order: -1,
    updated_at: new Date().toISOString(),
  };
}

function mapRowToPromotion(row: PromocionRow): StorePromotion {
  const badgeColor =
    row.badge_color === "accent" || row.badge_color === "secondary"
      ? row.badge_color
      : "primary";

  return {
    id: row.id,
    title: row.title,
    description: row.description || "",
    discount: row.discount?.trim() || "",
    originalPrice:
      typeof row.original_price === "number" ? row.original_price : undefined,
    promoPrice:
      typeof row.promo_price === "number" ? row.promo_price : undefined,
    image:
      row.image && row.image.trim() !== "/placeholder.svg"
        ? row.image.trim()
        : "",
    validUntil: row.valid_until || "",
    badge: row.badge || "Especial",
    badgeColor,
    conditions: row.conditions || undefined,
    active: typeof row.active === "boolean" ? row.active : true,
  };
}

function mapPromotionToRow(promo: StorePromotion, sortOrder = 0) {
  return {
    id: promo.id,
    is_banner: false,
    title: promo.title,
    description: promo.description,
    discount: promo.discount || "",
    original_price:
      typeof promo.originalPrice === "number" ? promo.originalPrice : null,
    promo_price: typeof promo.promoPrice === "number" ? promo.promoPrice : null,
    image: promo.image?.trim() || "",
    valid_until: promo.validUntil,
    badge: promo.badge,
    badge_color: promo.badgeColor,
    conditions: promo.conditions || null,
    banner_meta: null,
    active: promo.active !== false,
    sort_order: sortOrder,
    updated_at: new Date().toISOString(),
  };
}

function mapRowToSettings(row: ConfiguracionRow | null): SiteSettings {
  if (!row) return INITIAL_SITE_SETTINGS;

  const rawFloatingMsg = row.floating_whatsapp_message;
  const floatingWhatsappMessage =
    rawFloatingMsg === null || rawFloatingMsg === undefined
      ? INITIAL_SITE_SETTINGS.floatingWhatsappMessage
      : rawFloatingMsg.trim() === LEGACY_FLOATING_WHATSAPP_MSG
        ? INITIAL_SITE_SETTINGS.floatingWhatsappMessage
        : rawFloatingMsg;

  const rawLegalName = row.razon_social?.trim() || "";
  const legalName =
    !rawLegalName || rawLegalName === LEGACY_LEGAL_NAME
      ? INITIAL_SITE_SETTINGS.legalName
      : rawLegalName;

  return {
    whatsappPhone:
      sanitizeWhatsappPhone(row.whatsapp_phone || "") ||
      INITIAL_SITE_SETTINGS.whatsappPhone,
    floatingWhatsappMessage,
    address: row.address || INITIAL_SITE_SETTINGS.address,
    cityReference: row.city_reference || INITIAL_SITE_SETTINGS.cityReference,
    schedule: row.schedule || INITIAL_SITE_SETTINGS.schedule,
    phone1: row.phone_1 ?? INITIAL_SITE_SETTINGS.phone1,
    phone2: row.phone_2 ?? INITIAL_SITE_SETTINGS.phone2,
    instagramUrl: row.instagram_url ?? INITIAL_SITE_SETTINGS.instagramUrl,
    facebookUrl: row.facebook_url ?? INITIAL_SITE_SETTINGS.facebookUrl,
    tiktokUrl: row.tiktok_url ?? INITIAL_SITE_SETTINGS.tiktokUrl,
    legalName,
    nit: row.nit?.trim() ?? INITIAL_SITE_SETTINGS.nit,
    legalEmail: row.correo_legal?.trim() ?? INITIAL_SITE_SETTINGS.legalEmail,
  };
}

function mapSettingsToRow(settings: SiteSettings) {
  return {
    id: 1,
    whatsapp_phone:
      sanitizeWhatsappPhone(settings.whatsappPhone) ||
      INITIAL_SITE_SETTINGS.whatsappPhone,
    floating_whatsapp_message: settings.floatingWhatsappMessage,
    address: settings.address,
    city_reference: settings.cityReference,
    schedule: settings.schedule,
    phone_1: settings.phone1,
    phone_2: settings.phone2,
    instagram_url: settings.instagramUrl,
    facebook_url: settings.facebookUrl,
    tiktok_url: settings.tiktokUrl,
    razon_social: settings.legalName.trim() || INITIAL_SITE_SETTINGS.legalName,
    nit: settings.nit.trim(),
    correo_legal: settings.legalEmail.trim(),
    updated_at: new Date().toISOString(),
  };
}

async function requireAuthenticatedAdmin() {
  if (!isSupabaseConfigured) {
    throw new Error(
      "Configura NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local para guardar cambios en la nube.",
    );
  }
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error || !session) {
    throw new Error(
      "Debes iniciar sesión como administrador en /admin para modificar datos o subir fotos.",
    );
  }
  return session;
}

export async function fetchStoreFromSupabase(): Promise<FetchedSupabaseStore> {
  if (!isSupabaseConfigured) {
    return {
      state: {
        categories: INITIAL_CATEGORIES,
        products: INITIAL_PRODUCTS,
        promotions: INITIAL_PROMOTIONS,
        featuredBanner: INITIAL_FEATURED_BANNER,
        settings: INITIAL_SITE_SETTINGS,
      },
      remoteCounts: {
        categorias: INITIAL_CATEGORIES.length,
        productos: INITIAL_PRODUCTS.length,
        promociones: INITIAL_PROMOTIONS.length,
        hasConfiguracion: true,
      },
      categoriesTableAvailable: true,
      needsPromoMigration: false,
    };
  }

  const [catRes, prodRes, promoRes, configRes] = await Promise.all([
    supabase
      .from("categorias")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("productos")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("promociones")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase.from("configuracion").select("*").eq("id", 1).maybeSingle(),
  ]);

  let categoriesTableAvailable = true;
  if (catRes.error) {
    if (isMissingTableError(catRes.error)) {
      categoriesTableAvailable = false;
    } else {
      throw new Error(`Error al cargar categorías: ${catRes.error.message}`);
    }
  }

  if (prodRes.error) {
    throw new Error(`Error al cargar productos: ${prodRes.error.message}`);
  }
  if (promoRes.error && !isMissingTableError(promoRes.error)) {
    throw new Error(`Error al cargar promociones: ${promoRes.error.message}`);
  }
  if (configRes.error) {
    throw new Error(`Error al cargar configuración: ${configRes.error.message}`);
  }

  const categoriaRows = categoriesTableAvailable
    ? ((catRes.data || []) as CategoriaRow[])
    : [];
  const productoRows = (prodRes.data || []) as ProductoRow[];
  const promocionRows = promoRes.error
    ? []
    : ((promoRes.data || []) as PromocionRow[]);
  const configRow = (configRes.data || null) as ConfiguracionRow | null;

  const bannerRow =
    promocionRows.find(
      (row) => row.is_banner === true || row.id === FEATURED_BANNER_ROW_ID,
    ) || null;
  const promoCardRows = promocionRows.filter(
    (row) => row.is_banner !== true && row.id !== FEATURED_BANNER_ROW_ID,
  );

  const categories =
    categoriaRows.length > 0
      ? categoriaRows
          .map(mapRowToCategory)
          .sort((a, b) => a.sortOrder - b.sortOrder)
      : INITIAL_CATEGORIES;

  const hasSodaPromoInDb = promocionRows.some(
    (row) => row.id === SODA_GRATIS_PROMO_ID,
  );
  const needsPromoMigration = !promoRes.error && !hasSodaPromoInDb;

  const rawPromotions = promoCardRows.map(mapRowToPromotion);
  const rawBanner = bannerRow
    ? mapRowToBanner(bannerRow)
    : INITIAL_FEATURED_BANNER;

  const promotions = hasSodaPromoInDb
    ? rawPromotions
    : [
        ...INITIAL_PROMOTIONS,
        ...rawPromotions.map((promo) => ({ ...promo, active: false })),
      ];

  const featuredBanner = hasSodaPromoInDb
    ? rawBanner
    : { ...rawBanner, active: false };

  return {
    state: {
      categories,
      products: productoRows.map(mapRowToProduct),
      promotions,
      featuredBanner,
      settings: mapRowToSettings(configRow),
    },
    remoteCounts: {
      categorias: categoriaRows.length,
      productos: productoRows.length,
      promociones: promocionRows.length,
      hasConfiguracion: Boolean(configRow),
    },
    categoriesTableAvailable,
    needsPromoMigration,
  };
}

export async function saveCategoryInSupabase(
  category: StoreCategoryMeta,
): Promise<void> {
  await requireAuthenticatedAdmin();
  const { error } = await supabase
    .from("categorias")
    .upsert(mapCategoryToRow(category), { onConflict: "id" });

  if (error) {
    throw new Error(`No se pudo guardar la categoría: ${error.message}`);
  }
}

export async function updateCategoryActiveInSupabase(
  id: string,
  active: boolean,
): Promise<void> {
  await requireAuthenticatedAdmin();
  const { error } = await supabase
    .from("categorias")
    .update({ activa: active })
    .eq("id", id);

  if (error) {
    throw new Error(`No se pudo cambiar el estado: ${error.message}`);
  }
}

export async function deleteCategoryInSupabase(id: string): Promise<void> {
  await requireAuthenticatedAdmin();
  const { error } = await supabase.from("categorias").delete().eq("id", id);

  if (error) {
    throw new Error(`No se pudo eliminar la categoría: ${error.message}`);
  }
}

export async function saveProductInSupabase(
  product: StoreProduct,
  sortOrder = 0,
): Promise<void> {
  await requireAuthenticatedAdmin();
  const { error } = await supabase
    .from("productos")
    .upsert(mapProductToRow(product, sortOrder), { onConflict: "id" });

  if (error) {
    throw new Error(`No se pudo guardar el producto: ${error.message}`);
  }
}

export async function updateProductActiveInSupabase(
  id: string,
  active: boolean,
): Promise<void> {
  await requireAuthenticatedAdmin();
  const { error } = await supabase
    .from("productos")
    .update({ active, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    throw new Error(`No se pudo cambiar el estado: ${error.message}`);
  }
}

export async function deleteProductInSupabase(id: string): Promise<void> {
  await requireAuthenticatedAdmin();
  const { error } = await supabase.from("productos").delete().eq("id", id);

  if (error) {
    throw new Error(`No se pudo eliminar el producto: ${error.message}`);
  }
}

export async function savePromotionInSupabase(
  promo: StorePromotion,
  sortOrder = 0,
): Promise<void> {
  await requireAuthenticatedAdmin();
  const { error } = await supabase
    .from("promociones")
    .upsert(mapPromotionToRow(promo, sortOrder), { onConflict: "id" });

  if (error) {
    throw new Error(`No se pudo guardar la promoción: ${error.message}`);
  }
}

export async function updatePromotionActiveInSupabase(
  id: string,
  active: boolean,
): Promise<void> {
  await requireAuthenticatedAdmin();
  const { error } = await supabase
    .from("promociones")
    .update({ active, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    throw new Error(`No se pudo actualizar la promoción: ${error.message}`);
  }
}

export async function deletePromotionInSupabase(id: string): Promise<void> {
  await requireAuthenticatedAdmin();
  const { error } = await supabase.from("promociones").delete().eq("id", id);

  if (error) {
    throw new Error(`No se pudo eliminar la promoción: ${error.message}`);
  }
}

export async function saveFeaturedBannerInSupabase(
  banner: FeaturedBannerConfig,
): Promise<void> {
  await requireAuthenticatedAdmin();
  const { error } = await supabase
    .from("promociones")
    .upsert(mapBannerToRow(banner), { onConflict: "id" });

  if (error) {
    throw new Error(`No se pudo guardar el banner: ${error.message}`);
  }
}

/**
 * Deactivates any legacy promotions in `public.promociones` and inserts `promo-soda-gratis`
 * as the sole active promotion without deleting older rows.
 */
export async function ensureSodaPromotionMigrationInSupabase(): Promise<void> {
  await requireAuthenticatedAdmin();
  const now = new Date().toISOString();

  const { error: deactivateError } = await supabase
    .from("promociones")
    .update({ active: false, updated_at: now })
    .neq("id", SODA_GRATIS_PROMO_ID);

  if (deactivateError && !isMissingTableError(deactivateError)) {
    throw new Error(
      `No se pudieron desactivar las promociones anteriores: ${deactivateError.message}`,
    );
  }

  const sodaPromo = INITIAL_PROMOTIONS[0];
  if (!sodaPromo) return;

  const { error: upsertError } = await supabase
    .from("promociones")
    .upsert(mapPromotionToRow(sodaPromo, -2), { onConflict: "id" });

  if (upsertError && !isMissingTableError(upsertError)) {
    throw new Error(
      `No se pudo crear la promoción de soda gratis: ${upsertError.message}`,
    );
  }
}

export async function saveSettingsInSupabase(
  settings: SiteSettings,
): Promise<void> {
  await requireAuthenticatedAdmin();
  const { error } = await supabase
    .from("configuracion")
    .upsert(mapSettingsToRow(settings), { onConflict: "id" });

  if (error) {
    throw new Error(`No se pudo guardar la configuración: ${error.message}`);
  }
}

/**
 * Seeds initial categories, products, and configuration into Supabase.
 * When `replaceExisting` is true, removes obsolete categories/products before upserting.
 */
export async function importInitialCatalogToSupabase(options?: {
  seedCategories?: boolean;
  seedProducts?: boolean;
  seedPromotions?: boolean;
  seedConfig?: boolean;
  replaceExisting?: boolean;
}): Promise<void> {
  await requireAuthenticatedAdmin();

  const {
    seedCategories = true,
    seedProducts = true,
    seedPromotions = false,
    seedConfig = true,
    replaceExisting = false,
  } = options || {};

  let resolvedCategories: StoreCategoryMeta[] = [];

  if (seedCategories) {
    if (replaceExisting) {
      const { error: delCatErr } = await supabase
        .from("categorias")
        .delete()
        .neq("id", "00000000-0000-0000-0000-000000000000");
      if (delCatErr && !isMissingTableError(delCatErr)) {
        throw new Error(
          `Error al limpiar categorías anteriores: ${delCatErr.message}`,
        );
      }
    }

    const categoryRows = INITIAL_CATEGORIES.map((cat) =>
      mapCategoryToRow({
        ...cat,
        id: crypto.randomUUID(),
      }),
    );
    const { error } = await supabase
      .from("categorias")
      .upsert(categoryRows, { onConflict: "id" });
    if (error) {
      throw new Error(`Error al importar categorías: ${error.message}`);
    }
    resolvedCategories = categoryRows.map((row, idx) =>
      mapRowToCategory(row, idx),
    );
  }

  if (seedProducts) {
    if (resolvedCategories.length === 0) {
      const { data: existingCatRows } = await supabase
        .from("categorias")
        .select("*")
        .order("sort_order", { ascending: true });
      if (Array.isArray(existingCatRows) && existingCatRows.length > 0) {
        resolvedCategories = (existingCatRows as CategoriaRow[]).map(
          mapRowToCategory,
        );
      } else {
        resolvedCategories = INITIAL_CATEGORIES;
      }
    }

    if (replaceExisting) {
      const { error: delProdErr } = await supabase
        .from("productos")
        .delete()
        .neq("id", "__never_match__");
      if (delProdErr) {
        throw new Error(
          `Error al limpiar productos anteriores: ${delProdErr.message}`,
        );
      }
    }

    const productRows = INITIAL_PRODUCTS.map((product, index) => {
      const matchedCategory = getCategoryMeta(
        product.categoryId,
        resolvedCategories,
      );
      return mapProductToRow(
        {
          ...product,
          categoryId: matchedCategory?.slug || product.categoryId,
        },
        index,
      );
    });
    const { error } = await supabase
      .from("productos")
      .upsert(productRows, { onConflict: "id" });
    if (error) {
      throw new Error(`Error al importar productos: ${error.message}`);
    }
  }

  if (seedPromotions && INITIAL_PROMOTIONS.length > 0) {
    const promoRows = INITIAL_PROMOTIONS.map((promo, index) =>
      mapPromotionToRow(promo, index),
    );
    const { error } = await supabase
      .from("promociones")
      .upsert(promoRows, { onConflict: "id" });
    if (error && !isMissingTableError(error)) {
      throw new Error(`Error al importar promociones: ${error.message}`);
    }
  }

  if (seedConfig) {
    const { error } = await supabase
      .from("configuracion")
      .upsert(mapSettingsToRow(INITIAL_SITE_SETTINGS), { onConflict: "id" });
    if (error) {
      throw new Error(`Error al importar configuración: ${error.message}`);
    }
  }
}

function optimizeImageForUpload(file: File): Promise<{
  body: Blob | File;
  extension: string;
  contentType: string;
}> {
  if (file.type === "image/svg+xml" || file.type === "image/gif") {
    const ext = file.name.split(".").pop()?.toLowerCase() || "png";
    return Promise.resolve({
      body: file,
      extension: ext,
      contentType: file.type || "application/octet-stream",
    });
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () =>
      resolve({
        body: file,
        extension: file.name.split(".").pop()?.toLowerCase() || "jpg",
        contentType: file.type || "image/jpeg",
      });
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== "string") {
        resolve({
          body: file,
          extension: "jpg",
          contentType: file.type || "image/jpeg",
        });
        return;
      }

      const img = new window.Image();
      img.onerror = () =>
        resolve({
          body: file,
          extension: "jpg",
          contentType: file.type || "image/jpeg",
        });
      img.onload = () => {
        const maxDim = 1400;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve({
            body: file,
            extension: "jpg",
            contentType: file.type || "image/jpeg",
          });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve({
                body: file,
                extension: "jpg",
                contentType: file.type || "image/jpeg",
              });
              return;
            }
            resolve({
              body: blob,
              extension: "jpg",
              contentType: "image/jpeg",
            });
          },
          "image/jpeg",
          0.85,
        );
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads an image file to Supabase Storage bucket `imagenes-menu` and returns its public URL.
 */
export async function uploadMenuImageToSupabase(
  file: File,
  folder: "productos" | "promociones" = "productos",
): Promise<string> {
  await requireAuthenticatedAdmin();

  const { body, extension, contentType } = await optimizeImageForUpload(file);
  const fileName = `${folder}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${extension}`;

  const { error } = await supabase.storage
    .from(MENU_IMAGES_BUCKET)
    .upload(fileName, body, {
      contentType,
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw new Error(
      `Error al subir imagen al bucket '${MENU_IMAGES_BUCKET}': ${error.message}`,
    );
  }

  const { data } = supabase.storage
    .from(MENU_IMAGES_BUCKET)
    .getPublicUrl(fileName);

  if (!data?.publicUrl) {
    throw new Error("No se pudo obtener la URL pública de la imagen subida.");
  }

  return data.publicUrl;
}
