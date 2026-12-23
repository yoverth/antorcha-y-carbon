export type ProductTag = "" | "Nuevo" | "Popular" | "Imperdible" | "Más Vendido";

export interface PreparacionOption {
  nombre: string;
  precio: number;
  image?: string;
}

export interface StoreProduct {
  id: string;
  name: string;
  descripcion: string;
  categoryId: string;
  subcategoria?: string;
  price: number;
  priceDisplay?: string;
  image: string;
  images: string[];
  preparaciones?: PreparacionOption[];
  tag?: ProductTag;
  featured?: boolean;
  active: boolean;
}

export interface StoreCategoryMeta {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  icon?: string;
  sortOrder: number;
  active: boolean;
}

export interface StorePromotion {
  id: string;
  title: string;
  description: string;
  discount: string;
  originalPrice?: number;
  promoPrice?: number;
  image: string;
  validUntil: string;
  badge: string;
  badgeColor: "primary" | "accent" | "secondary";
  conditions?: string;
  active: boolean;
}

export interface FeaturedBannerConfig {
  active: boolean;
  badge: string;
  title: string;
  description: string;
  image: string;
  whatsappMessage: string;
  conditionsIntro: string;
  conditions: string[];
}

export interface SiteSettings {
  whatsappPhone: string;
  floatingWhatsappMessage: string;
  address: string;
  cityReference: string;
  schedule: string;
  phone1: string;
  phone2: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  legalName: string;
  nit: string;
  legalEmail: string;
}

export interface StoreState {
  categories: StoreCategoryMeta[];
  products: StoreProduct[];
  promotions: StorePromotion[];
  featuredBanner: FeaturedBannerConfig;
  settings: SiteSettings;
}

export const INITIAL_CATEGORIES: StoreCategoryMeta[] = [
  {
    id: "especialidades",
    slug: "especialidades",
    name: "Especialidades",
    shortName: "Especiales",
    icon: "star",
    sortOrder: 1,
    active: true,
  },
  {
    id: "pescados",
    slug: "pescados",
    name: "Pescados",
    shortName: "Pescados",
    icon: "fish",
    sortOrder: 2,
    active: true,
  },
  {
    id: "camarones-al-gusto",
    slug: "camarones-al-gusto",
    name: "Camarones al Gusto",
    shortName: "Camarones",
    icon: "shell",
    sortOrder: 3,
    active: true,
  },
  {
    id: "arroces",
    slug: "arroces",
    name: "Arroces",
    shortName: "Arroces",
    icon: "flame",
    sortOrder: 4,
    active: true,
  },
  {
    id: "carnes",
    slug: "carnes",
    name: "Carnes",
    shortName: "Carnes",
    icon: "beef",
    sortOrder: 5,
    active: true,
  },
  {
    id: "chuletas",
    slug: "chuletas",
    name: "Chuletas",
    shortName: "Chuletas",
    icon: "utensils",
    sortOrder: 6,
    active: true,
  },
  {
    id: "picadas",
    slug: "picadas",
    name: "Picadas",
    shortName: "Picadas",
    icon: "layers",
    sortOrder: 7,
    active: true,
  },
  {
    id: "almuerzos",
    slug: "almuerzos",
    name: "Almuerzos",
    shortName: "Almuerzos",
    icon: "sun",
    sortOrder: 8,
    active: true,
  },
  {
    id: "adicionales-y-salsas",
    slug: "adicionales-y-salsas",
    name: "Adicionales y Salsas",
    shortName: "Adicionales",
    icon: "plus-circle",
    sortOrder: 9,
    active: true,
  },
  {
    id: "bebidas",
    slug: "bebidas",
    name: "Bebidas",
    shortName: "Bebidas",
    icon: "cup-soda",
    sortOrder: 10,
    active: true,
  },
];

export const STORE_CATEGORIES = INITIAL_CATEGORIES;

export const PRODUCT_TAGS: Exclude<ProductTag, "">[] = [
  "Nuevo",
  "Popular",
  "Imperdible",
  "Más Vendido",
];

export const formatCOP = (value: number) => `$${value.toLocaleString("es-CO")}`;

const SHORT_NAME_BY_SLUG: Record<string, string> = {
  especialidades: "Especiales",
  "camarones-al-gusto": "Camarones",
  "adicionales-y-salsas": "Adicionales",
};

const CATEGORY_ALIASES_BY_SLUG: Record<string, string[]> = {
  especialidades: ["especialidades", "especiales", "carta"],
  pescados: ["pescados"],
  "camarones-al-gusto": ["camarones", "camarones-al-gusto"],
  arroces: ["arroces"],
  carnes: ["carnes", "parrilla"],
  chuletas: ["chuletas"],
  picadas: ["picadas"],
  almuerzos: ["almuerzos", "menu-dia", "corrientes"],
  "adicionales-y-salsas": [
    "adicionales",
    "adicionales-y-salsas",
    "principios",
  ],
  bebidas: ["bebidas"],
};

export function toCategorySlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function deriveCategoryShortName(name: string): string {
  const trimmed = name.trim();
  const slug = toCategorySlug(trimmed);
  return SHORT_NAME_BY_SLUG[slug] || trimmed;
}

/**
 * Returns category metadata matching `product.categoryId`:
 * 1) exact match against `categoria.slug` (primary link used by productos.category_id)
 * 2) exact match against `categoria.id`
 * 3) legacy slug/alias match against category name or shortName
 */
export function getCategoryMeta(
  categoryId: string,
  categoriesList: StoreCategoryMeta[] = INITIAL_CATEGORIES,
): StoreCategoryMeta | undefined {
  const bySlug = categoriesList.find((cat) => cat.slug === categoryId);
  if (bySlug) return bySlug;

  const byId = categoriesList.find((cat) => cat.id === categoryId);
  if (byId) return byId;

  const targetSlug = toCategorySlug(categoryId);
  if (!targetSlug) return undefined;

  return categoriesList.find((cat) => {
    const slugNorm = toCategorySlug(cat.slug);
    const nameSlug = toCategorySlug(cat.name);
    const shortSlug = toCategorySlug(cat.shortName);
    if (
      slugNorm === targetSlug ||
      nameSlug === targetSlug ||
      shortSlug === targetSlug
    ) {
      return true;
    }
    const aliases = CATEGORY_ALIASES_BY_SLUG[slugNorm] || CATEGORY_ALIASES_BY_SLUG[nameSlug];
    return Boolean(aliases && aliases.includes(targetSlug));
  });
}

/**
 * Checks whether a product's `categoryId` belongs to a given category item.
 */
export function doesProductBelongToCategory(
  productCategoryId: string,
  category: StoreCategoryMeta,
  categoriesList: StoreCategoryMeta[] = INITIAL_CATEGORIES,
): boolean {
  if (productCategoryId === category.slug || productCategoryId === category.id) {
    return true;
  }
  const resolved = getCategoryMeta(productCategoryId, categoriesList);
  return resolved?.slug === category.slug;
}

/**
 * Computes consistent price display metadata for a product card or search result.
 */
export function getProductPriceInfo(product: {
  price: number;
  priceDisplay?: string;
  preparaciones?: PreparacionOption[];
}) {
  const hasPreparaciones = Boolean(
    product.preparaciones && product.preparaciones.length > 0,
  );

  let baseMinPrice = product.price;
  if (hasPreparaciones && product.preparaciones) {
    const validPrices = product.preparaciones
      .map((p) => p.precio)
      .filter((p) => p > 0);
    if (validPrices.length > 0) {
      baseMinPrice = Math.min(...validPrices);
    }
  }

  const priceLabel =
    product.priceDisplay?.trim() ||
    (hasPreparaciones && baseMinPrice > 0
      ? `Desde ${formatCOP(baseMinPrice)}`
      : product.price > 0
        ? formatCOP(product.price)
        : "Precio por confirmar");

  const hasConfirmedPrice = product.price > 0 || baseMinPrice > 0;

  return {
    hasPreparaciones,
    baseMinPrice,
    priceLabel,
    hasConfirmedPrice,
  };
}

/**
 * Returns the deduplicated image gallery for a product, combining its primary
 * image, additional gallery images, and any preparation-specific images.
 */
export function getProductGallery(product: {
  image?: string;
  images?: string[];
  preparaciones?: PreparacionOption[];
}): string[] {
  const seen = new Set<string>();
  const gallery: string[] = [];

  const pushUnique = (src?: string) => {
    const trimmed = src?.trim();
    if (!trimmed || seen.has(trimmed)) return;
    seen.add(trimmed);
    gallery.push(trimmed);
  };

  if (Array.isArray(product.images)) {
    for (const img of product.images) {
      pushUnique(img);
    }
  }
  pushUnique(product.image);

  if (Array.isArray(product.preparaciones)) {
    for (const prep of product.preparaciones) {
      pushUnique(prep.image);
    }
  }

  return gallery.length > 0 ? gallery : ["/placeholder.svg"];
}

const createFishPreparations = (prices: {
  frito: number;
  encocado: number;
  camarones: number;
  marinera: number;
  ajillo: number;
  criolla: number;
}): PreparacionOption[] => [
  { nombre: "Frito", precio: prices.frito },
  { nombre: "Encocado", precio: prices.encocado },
  { nombre: "Salsa de Camarón", precio: prices.camarones },
  { nombre: "Salsa Marinera", precio: prices.marinera },
  { nombre: "Al Ajillo", precio: prices.ajillo },
  { nombre: "A la Criolla", precio: prices.criolla },
];

const SHRIMP_PHOTO_URL =
  "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=800&h=600&fit=crop";
const ARROZ_ANTORCHA_URL =
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/arrozantorcha-25Vl8zyEgQxZrGDzafdHwiMW30ajEB.jpg";
const ARROZ_CAMARONES_URL =
  "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=800&h=600&fit=crop";

export const INITIAL_PRODUCTS: StoreProduct[] = [
  // 1. Especialidades
  {
    id: "esp-cazuela-mariscos",
    name: "Cazuela de Mariscos",
    descripcion:
      "Cazuela cremosa de mariscos preparada al estilo de la casa, acompañada de arroz blanco, patacones y ensalada fresca. Incluye sopa y bebida en hora del almuerzo.",
    categoryId: "especialidades",
    price: 42000,
    image: "/img/casuela.jpg",
    images: ["/img/casuela.jpg"],
    tag: "Popular",
    featured: true,
    active: true,
  },
  {
    id: "esp-cazuela-camarones",
    name: "Cazuela de Camarones",
    descripcion:
      "Cazuela caliente de camarones frescos en salsa tradicional de la casa, acompañada de arroz blanco, patacones y ensalada fresca. Incluye sopa y bebida en hora del almuerzo.",
    categoryId: "especialidades",
    price: 36000,
    image: "/img/casuela.jpg",
    images: ["/img/casuela.jpg"],
    tag: "Nuevo",
    active: true,
  },

  // 2. Pescados
  {
    id: "pes-sierra",
    name: "Sierra",
    descripcion:
      "Pescado sierra preparado a tu elección, servido con arroz blanco, patacones y ensalada fresca. Incluye sopa y bebida en hora del almuerzo; en pescado frito el principio es gratis si lo desea.",
    categoryId: "pescados",
    price: 28000,
    priceDisplay: "Desde $28.000",
    preparaciones: createFishPreparations({
      frito: 28000,
      encocado: 32000,
      camarones: 37000,
      marinera: 40000,
      ajillo: 32000,
      criolla: 32000,
    }),
    image: "/img/sierra carta.jpg",
    images: ["/img/sierra carta.jpg"],
    active: true,
  },
  {
    id: "pes-pargo",
    name: "Pargo",
    descripcion:
      "Pargo fresco preparado a tu elección, servido con arroz blanco, patacones y ensalada fresca. Incluye sopa y bebida en hora del almuerzo; en pescado frito el principio es gratis si lo desea.",
    categoryId: "pescados",
    price: 35000,
    priceDisplay: "Desde $35.000",
    preparaciones: createFishPreparations({
      frito: 35000,
      encocado: 38000,
      camarones: 43000,
      marinera: 43000,
      ajillo: 38000,
      criolla: 38000,
    }),
    image: "/img/pargo.jpg",
    images: ["/img/pargo.jpg"],
    tag: "Popular",
    active: true,
  },
  {
    id: "pes-tilapia",
    name: "Tilapia",
    descripcion:
      "Tilapia fresca preparada a tu elección, servida con arroz blanco, patacones y ensalada fresca. Incluye sopa y bebida en hora del almuerzo; en pescado frito el principio es gratis si lo desea.",
    categoryId: "pescados",
    price: 27000,
    priceDisplay: "Desde $27.000",
    preparaciones: createFishPreparations({
      frito: 27000,
      encocado: 30000,
      camarones: 35000,
      marinera: 35000,
      ajillo: 30000,
      criolla: 30000,
    }),
    image: "/img/tilapia.jpg",
    images: ["/img/tilapia.jpg"],
    tag: "Popular",
    active: true,
  },
  {
    id: "pes-pelada",
    name: "Pelada",
    descripcion:
      "Pescado pelada preparado a tu elección, servido con arroz blanco, patacones y ensalada fresca. Incluye sopa y bebida en hora del almuerzo; en pescado frito el principio es gratis si lo desea.",
    categoryId: "pescados",
    price: 35000,
    priceDisplay: "Desde $35.000",
    preparaciones: createFishPreparations({
      frito: 35000,
      encocado: 38000,
      camarones: 43000,
      marinera: 43000,
      ajillo: 38000,
      criolla: 38000,
    }),
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "pes-trucha",
    name: "Trucha",
    descripcion:
      "Trucha fresca preparada a tu elección, acompañada de arroz blanco, patacones y ensalada fresca. Incluye sopa y bebida en hora del almuerzo; en pescado frito el principio es gratis si lo desea.",
    categoryId: "pescados",
    price: 24000,
    priceDisplay: "Desde $24.000",
    preparaciones: createFishPreparations({
      frito: 24000,
      encocado: 28000,
      camarones: 30000,
      marinera: 32000,
      ajillo: 28000,
      criolla: 28000,
    }),
    image: "/img/truchaensaladecamaron.jpg",
    images: ["/img/truchaensaladecamaron.jpg"],
    tag: "Imperdible",
    featured: true,
    active: true,
  },

  // 3. Camarones al Gusto
  {
    id: "esp-6",
    name: "Camarones",
    descripcion:
      "Camarones preparados a tu elección entre encocados, apanados, ceviche, al ajillo o cóctel. Acompañados de arroz blanco, patacones y ensalada fresca (cóctel con galletas saltín y ceviche con chips de plátano); incluye sopa y bebida en hora del almuerzo.",
    categoryId: "camarones-al-gusto",
    price: 32000,
    priceDisplay: "Desde $32.000",
    preparaciones: [
      { nombre: "Encocados", precio: 34000 },
      { nombre: "Apanados", precio: 32000 },
      { nombre: "Ceviche", precio: 34000, image: "/img/ceviche.jpg" },
      { nombre: "Al ajillo", precio: 34000 },
      { nombre: "Cóctel", precio: 34000 },
    ],
    image: SHRIMP_PHOTO_URL,
    images: [SHRIMP_PHOTO_URL, "/img/ceviche.jpg"],
    tag: "Popular",
    active: true,
  },

  // 4. Arroces
  {
    id: "alm-3",
    name: "Arroz Endiablado",
    descripcion:
      "Arroz especial preparado al estilo de la casa con un toque intenso, acompañado de ensalada y patacones. Incluye sopa y bebida en hora del almuerzo.",
    categoryId: "arroces",
    price: 38000,
    image: ARROZ_ANTORCHA_URL,
    images: [ARROZ_ANTORCHA_URL],
    active: true,
  },
  {
    id: "alm-4",
    name: "Arroz Marinero",
    descripcion:
      "Arroz marinero salteado con frutos del mar, acompañado de ensalada y patacones. Incluye sopa y bebida en hora del almuerzo.",
    categoryId: "arroces",
    price: 35000,
    image: ARROZ_CAMARONES_URL,
    images: [ARROZ_CAMARONES_URL],
    active: true,
  },
  {
    id: "esp-3",
    name: "Arroz Antorcha",
    descripcion:
      "Arroz especial de la casa salteado con combinación de carnes, chorizo y verduras, acompañado de ensalada y patacones. Incluye sopa y bebida en hora del almuerzo.",
    categoryId: "arroces",
    price: 38000,
    image: ARROZ_ANTORCHA_URL,
    images: [ARROZ_ANTORCHA_URL],
    tag: "Popular",
    featured: true,
    active: true,
  },
  {
    id: "mar-5",
    name: "Arroz con Camarones",
    descripcion:
      "Arroz preparado con camarones salteados y sazón tradicional de la casa, acompañado de ensalada y patacones. Incluye sopa y bebida en hora del almuerzo.",
    categoryId: "arroces",
    price: 35000,
    image: ARROZ_CAMARONES_URL,
    images: [ARROZ_CAMARONES_URL],
    active: true,
  },

  // 5. Carnes
  {
    id: "car-res",
    name: "Res",
    descripcion:
      "Corte de carne de res a tu elección, servido con ensalada, papas a la francesa y maduro o patacón (incluye arroz en bistec a caballo y encebollado).",
    categoryId: "carnes",
    price: 27000,
    priceDisplay: "Desde $27.000",
    preparaciones: [
      { nombre: "Parrilla", precio: 27000, image: "/img/carne res.jpg" },
      { nombre: "Salsa de Coco", precio: 28000 },
      { nombre: "Salsa BBQ", precio: 28000 },
      {
        nombre: "Bistec a Caballo",
        precio: 28000,
        image: "/img/bistcaballo.jpg",
      },
    ],
    image: "/img/carne res.jpg",
    images: ["/img/carne res.jpg", "/img/bistcaballo.jpg"],
    tag: "Popular",
    featured: true,
    active: true,
  },
  {
    id: "car-pollo",
    name: "Pollo",
    descripcion:
      "Pechuga de pollo preparada a tu elección, servida con ensalada, papas a la francesa y maduro o patacón.",
    categoryId: "carnes",
    price: 27000,
    priceDisplay: "Desde $27.000",
    preparaciones: [
      { nombre: "Parrilla", precio: 27000 },
      { nombre: "Salsa de Coco", precio: 28000 },
      { nombre: "Salsa BBQ", precio: 28000 },
    ],
    image: "/img/polloensalsa.jpg",
    images: ["/img/polloensalsa.jpg"],
    active: true,
  },
  {
    id: "car-cerdo",
    name: "Cerdo",
    descripcion:
      "Corte de carne de cerdo preparado a tu elección, servido con ensalada, papas a la francesa y maduro o patacón.",
    categoryId: "carnes",
    price: 27000,
    priceDisplay: "Desde $27.000",
    preparaciones: [
      { nombre: "Parrilla", precio: 27000 },
      { nombre: "Salsa de Coco", precio: 28000 },
      { nombre: "Salsa BBQ", precio: 28000 },
    ],
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "car-mixta",
    name: "Mixta",
    descripcion:
      "Combinación de carnes a tu elección, servida con ensalada, papas a la francesa y maduro o patacón.",
    categoryId: "carnes",
    price: 35000,
    priceDisplay: "Desde $35.000",
    preparaciones: [
      { nombre: "Parrilla", precio: 35000 },
      { nombre: "Salsa de Coco", precio: 37000 },
      { nombre: "Salsa BBQ", precio: 37000 },
    ],
    image: "/img/carne res.jpg",
    images: ["/img/carne res.jpg"],
    tag: "Imperdible",
    active: true,
  },
  {
    id: "car-costilla",
    name: "Costilla",
    descripcion:
      "Costillas jugosas preparadas a tu elección, acompañadas de ensalada, papas a la francesa y maduro o patacón.",
    categoryId: "carnes",
    price: 27000,
    priceDisplay: "Desde $27.000",
    preparaciones: [
      { nombre: "Parrilla", precio: 27000, image: "/img/costilascarta.jpg" },
      { nombre: "Salsa de Coco", precio: 28000 },
      {
        nombre: "Salsa BBQ",
        precio: 28000,
        image: "/img/bandejacostilla.jpg",
      },
    ],
    image: "/img/costilascarta.jpg",
    images: ["/img/costilascarta.jpg", "/img/bandejacostilla.jpg"],
    active: true,
  },
  {
    id: "car-chorizo",
    name: "Chorizo",
    descripcion:
      "Chorizo a la parrilla al carbón, acompañado de ensalada, papas a la francesa y maduro o patacón.",
    categoryId: "carnes",
    price: 15000,
    priceDisplay: "$15.000",
    preparaciones: [{ nombre: "Parrilla", precio: 15000 }],
    image: "/img/chorizo.jpg",
    images: ["/img/chorizo.jpg"],
    active: true,
  },

  // 6. Chuletas
  {
    id: "chu-pollo",
    name: "Chuleta de Pollo",
    descripcion:
      "Chuleta de pollo crocante servida con arroz, papas a la francesa, patacón o maduro y ensalada fresca.",
    categoryId: "chuletas",
    price: 24000,
    image: "/img/chuleton.jpg",
    images: ["/img/chuleton.jpg"],
    active: true,
  },
  {
    id: "chu-cerdo",
    name: "Chuleta de Cerdo",
    descripcion:
      "Chuleta de cerdo dorada al estilo de la casa, acompañada de arroz, papas a la francesa, patacón o maduro y ensalada fresca.",
    categoryId: "chuletas",
    price: 24000,
    image: "/img/chuleton.jpg",
    images: ["/img/chuleton.jpg"],
    tag: "Popular",
    active: true,
  },

  // 7. Picadas
  {
    id: "pic-antorcha",
    name: "Picada Antorcha",
    descripcion:
      "Picada con carne de res, cerdo, pollo, costilla y chorizo, acompañada de papas a la francesa, patacón o maduro y ensalada fresca.",
    categoryId: "picadas",
    price: 30000,
    priceDisplay: "Desde $30.000",
    preparaciones: [
      { nombre: "Personal", precio: 30000 },
      { nombre: "XL", precio: 45000 },
      { nombre: "XXL", precio: 65000 },
    ],
    image: "/img/costilascarta.jpg",
    images: ["/img/costilascarta.jpg"],
    tag: "Más Vendido",
    featured: true,
    active: true,
  },

  // 8. Almuerzos
  {
    id: "alm-menu-dia",
    name: "Menú del día",
    descripcion:
      "Almuerzo completo con sopa del día o sancocho de pescado, proteína, arroz, principio (del día o fríjol), ensalada, maduro o patacón y bebida.",
    categoryId: "almuerzos",
    price: 17000,
    priceDisplay: "$17.000 / Domingos $20.000",
    preparaciones: [
      { nombre: "Lunes a Sábado", precio: 17000 },
      { nombre: "Domingos", precio: 20000 },
    ],
    image: "/img/menudia.jpg",
    images: ["/img/menudia.jpg"],
    tag: "Popular",
    active: true,
  },
  {
    id: "alm-pescado-frito",
    name: "Pescado frito del día",
    descripcion:
      "Almuerzo con pescado frito del día, sopa del día o sancocho de pescado, arroz, principio (del día o fríjol), ensalada, maduro o patacón y bebida.",
    categoryId: "almuerzos",
    price: 16000,
    image: "/img/tilapia.jpg",
    images: ["/img/tilapia.jpg"],
    active: true,
  },
  {
    id: "alm-carnes-bistec",
    name: "Carnes en bistec o encebollado",
    descripcion:
      "Almuerzo con carne en bistec o encebollado, sopa del día o sancocho de pescado, arroz, principio (del día o fríjol), ensalada, maduro o patacón y bebida.",
    categoryId: "almuerzos",
    price: 15000,
    image: "/img/carnebiste.jpg",
    images: ["/img/carnebiste.jpg"],
    active: true,
  },
  {
    id: "alm-costilla",
    name: "Costilla ahumada en salsa de coco o BBQ",
    descripcion:
      "Almuerzo con costilla ahumada en salsa de coco o BBQ, sopa del día o sancocho de pescado, arroz, principio (del día o fríjol), ensalada, maduro o patacón y bebida.",
    categoryId: "almuerzos",
    price: 17000,
    image: "/img/bandejacostilla.jpg",
    images: ["/img/bandejacostilla.jpg"],
    active: true,
  },
  {
    id: "alm-chuletas",
    name: "Chuletas almuerzo",
    descripcion:
      "Almuerzo con chuleta dorada, sopa del día o sancocho de pescado, arroz, principio (del día o fríjol), ensalada, maduro o patacón y bebida.",
    categoryId: "almuerzos",
    price: 14000,
    image: "/img/chuleton.jpg",
    images: ["/img/chuleton.jpg"],
    active: true,
  },
  {
    id: "alm-chorizo",
    name: "Chorizo almuerzo",
    descripcion:
      "Almuerzo con chorizo asado, sopa del día o sancocho de pescado, arroz, principio (del día o fríjol), ensalada, maduro o patacón y bebida.",
    categoryId: "almuerzos",
    price: 14000,
    image: "/img/chorizo.jpg",
    images: ["/img/chorizo.jpg"],
    active: true,
  },
  {
    id: "alm-carnes-parrilla",
    name: "Carnes a la parrilla almuerzo",
    descripcion:
      "Almuerzo con carne a la parrilla, sopa del día o sancocho de pescado, arroz, principio (del día o fríjol), ensalada, maduro o patacón y bebida.",
    categoryId: "almuerzos",
    price: 14000,
    image: "/img/carne res.jpg",
    images: ["/img/carne res.jpg"],
    active: true,
  },
  {
    id: "alm-frijolada",
    name: "Frijolada - Solo viernes",
    descripcion:
      "Frijolada especial disponible solo los viernes; incluye sopa o sancocho de pescado, proteína, arroz, principio, ensalada, maduro o patacón y bebida.",
    categoryId: "almuerzos",
    price: 16000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "alm-chicharron",
    name: "Chicharrón - Solo viernes",
    descripcion:
      "Almuerzo de chicharrón crocante disponible solo los viernes; incluye sopa o sancocho de pescado, arroz, principio, ensalada, maduro o patacón y bebida.",
    categoryId: "almuerzos",
    price: 16000,
    image: "/img/chicharon.jpg",
    images: ["/img/chicharon.jpg"],
    active: true,
  },
  {
    id: "alm-bandeja-paisa",
    name: "Bandeja Paisa - Solo viernes",
    descripcion:
      "Tradicional Bandeja Paisa disponible solo los viernes con frijoles, chicharrón, carne, chorizo, huevo frito, arroz, maduro y bebida.",
    categoryId: "almuerzos",
    price: 30000,
    image: "/img/bandejapaisa.jpg",
    images: ["/img/bandejapaisa.jpg"],
    tag: "Popular",
    active: true,
  },

  // 9. Adicionales y Salsas
  {
    id: "adi-patacon",
    name: "Patacón",
    descripcion: "Porción adicional de patacones crocantes de plátano verde.",
    categoryId: "adicionales-y-salsas",
    subcategoria: "Adicionales",
    price: 4500,
    image: "/img/toston.jpg",
    images: ["/img/toston.jpg"],
    active: true,
  },
  {
    id: "adi-sopa",
    name: "Sopa",
    descripcion: "Porción adicional de sopa casera del día.",
    categoryId: "adicionales",
    subcategoria: "Adicionales",
    price: 7000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "adi-arroz",
    name: "Arroz",
    descripcion: "Porción adicional de arroz blanco.",
    categoryId: "adicionales",
    subcategoria: "Adicionales",
    price: 3500,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "adi-principio",
    name: "Principio",
    descripcion: "Porción adicional de principio del día o fríjol.",
    categoryId: "adicionales",
    subcategoria: "Adicionales",
    price: 4500,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "adi-maduro",
    name: "Maduro",
    descripcion: "Porción adicional de tajadas de plátano maduro.",
    categoryId: "adicionales",
    subcategoria: "Adicionales",
    price: 4500,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "adi-ensalada",
    name: "Ensalada",
    descripcion: "Porción adicional de ensalada fresca de la casa.",
    categoryId: "adicionales",
    subcategoria: "Adicionales",
    price: 4500,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "adi-queso",
    name: "Queso",
    descripcion: "Porción adicional de queso fresco.",
    categoryId: "adicionales",
    subcategoria: "Adicionales",
    price: 7000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "adi-papas-francesa",
    name: "Papas a la francesa",
    descripcion: "Porción adicional de papas a la francesa crocantes.",
    categoryId: "adicionales",
    subcategoria: "Adicionales",
    price: 7000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "adi-papa-vapor",
    name: "Papa al vapor",
    descripcion: "Porción adicional de papa cocida al vapor.",
    categoryId: "adicionales",
    subcategoria: "Adicionales",
    price: 7000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "adi-huevo-frito",
    name: "Huevo frito",
    descripcion: "Adición de huevo frito.",
    categoryId: "adicionales",
    subcategoria: "Adicionales",
    price: 4500,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "adi-salsa-bbq",
    name: "Salsa BBQ",
    descripcion: "Porción adicional de salsa BBQ de la casa.",
    categoryId: "adicionales",
    subcategoria: "Salsas",
    price: 3000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "adi-salsa-encebollado",
    name: "Salsa Encebollado",
    descripcion: "Porción adicional de salsa encebollada tradicional.",
    categoryId: "adicionales",
    subcategoria: "Salsas",
    price: 3000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "adi-salsa-bistec",
    name: "Salsa Bistec",
    descripcion: "Porción adicional de salsa tipo bistec casera.",
    categoryId: "adicionales",
    subcategoria: "Salsas",
    price: 3000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "adi-salsa-champinones",
    name: "Salsa Champiñones",
    descripcion: "Porción adicional de salsa cremosa de champiñones.",
    categoryId: "adicionales",
    subcategoria: "Salsas",
    price: 3000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "adi-salsa-coco",
    name: "Salsa de Coco",
    descripcion: "Porción adicional de salsa de coco tradicional.",
    categoryId: "adicionales",
    subcategoria: "Salsas",
    price: 3000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },

  // 10. Bebidas
  {
    id: "beb-aromaticas",
    name: "Aromáticas",
    descripcion: "Infusión aromática caliente tradicional.",
    categoryId: "bebidas",
    price: 3000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "beb-chocolate",
    name: "Chocolate",
    descripcion: "Taza de chocolate caliente tradicional.",
    categoryId: "bebidas",
    price: 5000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "beb-cafe",
    name: "Café negro o en leche",
    descripcion: "Café colombiano tradicional negro o en leche.",
    categoryId: "bebidas",
    price: 3000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "beb-jugos-agua",
    name: "Jugos en agua",
    descripcion: "Jugo natural de fruta preparado en agua.",
    categoryId: "bebidas",
    price: 5000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "beb-jugos-leche",
    name: "Jugos en leche",
    descripcion: "Jugo natural de fruta preparado en leche.",
    categoryId: "bebidas",
    price: 8000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "beb-limonada-natural",
    name: "Limonada natural",
    descripcion: "Limonada natural refrescante recién preparada.",
    categoryId: "bebidas",
    price: 5000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "beb-gaseosa",
    name: "Gaseosa",
    descripcion: "Bebida gaseosa fría en presentación personal.",
    categoryId: "bebidas",
    price: 4000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "beb-agua",
    name: "Botella de agua",
    descripcion: "Agua embotellada fría o al clima.",
    categoryId: "bebidas",
    price: 3000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "beb-jugos-hit",
    name: "Jugos Hit",
    descripcion: "Jugo Hit en presentación personal.",
    categoryId: "bebidas",
    price: 4000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "beb-cerveza",
    name: "Cerveza",
    descripcion: "Cerveza nacional bien fría.",
    categoryId: "bebidas",
    price: 4000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "beb-micheladas",
    name: "Micheladas",
    descripcion: "Cerveza michelada con limón y sal.",
    categoryId: "bebidas",
    price: 8000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "beb-borojo",
    name: "Especial de Borojó",
    descripcion: "Bebida especial energética de borojó preparada al instante.",
    categoryId: "bebidas",
    price: 10000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "beb-aguacate",
    name: "Especial de Aguacate",
    descripcion: "Bebida especial cremosa de aguacate.",
    categoryId: "bebidas",
    price: 10000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "beb-coctel-coco",
    name: "Cóctel de coco",
    descripcion: "Refrescante cóctel cremoso de coco.",
    categoryId: "bebidas",
    price: 10000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "beb-limonada-coco",
    name: "Limonada de coco",
    descripcion: "Limonada cremosa de coco preparada al momento.",
    categoryId: "bebidas",
    price: 10000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
];

export const INITIAL_FEATURED_BANNER: FeaturedBannerConfig = {
  active: false,
  badge: "",
  title: "",
  description: "",
  image: "/img/ceviche.jpg",
  whatsappMessage: "",
  conditionsIntro: "",
  conditions: [],
};

export const SODA_GRATIS_PROMO_ID = "promo-soda-gratis";

export const INITIAL_PROMOTIONS: StorePromotion[] = [
  {
    id: SODA_GRATIS_PROMO_ID,
    title: "¡Compra, Disfruta y Ahorra!",
    description:
      "Por compras de más de $100.000, llévate una SODA ¡GRATIS!",
    discount: "GRATIS",
    image: "",
    validUntil: "Compras mayores a $100.000",
    badge: "Obsequio Especial",
    badgeColor: "primary",
    conditions:
      "Válido por compras superiores a $100.000 COP. Aplica una soda gratis por pedido.",
    active: true,
  },
];

export const INITIAL_SITE_SETTINGS: SiteSettings = {
  whatsappPhone: "573207850354",
  floatingWhatsappMessage:
    "¡Hola, Antorcha y Carbones! 👋 Vengo desde su página web y me gustaría hacer un pedido a domicilio o consultar sobre el menú de hoy.",
  address: "Parque Bolívar, Calle 21 Carrera 7-15",
  cityReference: "Pasto, Nariño, Colombia",
  schedule: "Lunes a Domingo: 12:00 PM - 4:00 PM",
  phone1: "+57 (2) 723 4567",
  phone2: "+57 315 123 4567",
  instagramUrl: "https://www.instagram.com/antorchaycarbon2019/",
  facebookUrl: "https://www.facebook.com/Antorchacarbon",
  tiktokUrl: "https://www.tiktok.com/@antorcha_pasto",
  legalName: "Antorcha y Carbones",
  nit: "",
  legalEmail: "",
};

export function sanitizeWhatsappPhone(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function buildWhatsAppLink(phone: string, message?: string): string {
  const cleanPhone =
    sanitizeWhatsappPhone(phone) || INITIAL_SITE_SETTINGS.whatsappPhone;
  if (message && message.trim().length > 0) {
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  }
  return `https://wa.me/${cleanPhone}`;
}

export const INITIAL_STORE_STATE: StoreState = {
  categories: INITIAL_CATEGORIES,
  products: INITIAL_PRODUCTS,
  promotions: INITIAL_PROMOTIONS,
  featuredBanner: INITIAL_FEATURED_BANNER,
  settings: INITIAL_SITE_SETTINGS,
};
