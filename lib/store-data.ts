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
  name: string;
  shortName: string;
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
  products: StoreProduct[];
  promotions: StorePromotion[];
  featuredBanner: FeaturedBannerConfig;
  settings: SiteSettings;
}

export const STORE_CATEGORIES: StoreCategoryMeta[] = [
  { id: "carta", name: "Platos Carta", shortName: "Carta" },
  { id: "almuerzos", name: "Almuerzos Antorcha", shortName: "Almuerzos" },
  { id: "especiales", name: "Especialidades", shortName: "Especiales" },
  { id: "pescados", name: "Pescados", shortName: "Pescados" },
  { id: "mariscos", name: "Mariscos", shortName: "Mariscos" },
  { id: "picadas", name: "Picadas", shortName: "Picadas" },
  { id: "menu-dia", name: "Menú del Día", shortName: "Menú Día" },
  { id: "corrientes", name: "Corriente o Normal", shortName: "Corriente" },
  { id: "parrilla", name: "A la Parrilla", shortName: "Parrilla" },
  { id: "chuletas", name: "Chuletas", shortName: "Chuletas" },
  { id: "principios", name: "Principios", shortName: "Principios" },
];

export const PRODUCT_TAGS: Exclude<ProductTag, "">[] = [
  "Nuevo",
  "Popular",
  "Imperdible",
  "Más Vendido",
];

export const formatCOP = (value: number) => `$${value.toLocaleString("es-CO")}`;

/**
 * Returns category metadata for a given categoryId, or undefined if not found.
 */
export function getCategoryMeta(
  categoryId: string,
): StoreCategoryMeta | undefined {
  return STORE_CATEGORIES.find((cat) => cat.id === categoryId);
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
  ajillo: number;
  encocado: number;
  criolla: number;
  camarones: number;
  marinera: number;
}): PreparacionOption[] => [
  { nombre: "Frito", precio: prices.frito },
  { nombre: "Al ajillo", precio: prices.ajillo },
  { nombre: "Encocado", precio: prices.encocado },
  { nombre: "A la criolla", precio: prices.criolla },
  { nombre: "En salsa de camarones", precio: prices.camarones },
  { nombre: "En salsa marinera", precio: prices.marinera },
];

export const INITIAL_PRODUCTS: StoreProduct[] = [
  // Platos Carta
  {
    id: "carta-3",
    name: "Tostón",
    descripcion:
      "Crujiente patacón de plátano verde servido con carne desmechada en salsa, acompañado de arroz blanco, ensalada de papa y ensalada fresca.",
    categoryId: "carta",
    price: 15000,
    image: "/img/toston.jpg",
    images: ["/img/toston.jpg"],
    tag: "Nuevo",
    active: true,
  },
  {
    id: "esp-1",
    name: "Bistec a Caballo",
    descripcion:
      "Corte de carne preparado en guiso tradicional de tomate y cebolla, coronado con huevos fritos y acompañado de arroz blanco, plátano maduro y ensalada.",
    categoryId: "carta",
    price: 180000,
    image: "/img/bistcaballo.jpg",
    images: ["/img/bistcaballo.jpg"],
    tag: "Popular",
    active: true,
  },
  {
    id: "corr-2",
    name: "Chuletón",
    descripcion:
      "Jugoso corte de chuleta servido en salsa con cebolla, acompañado de arroz blanco, frijoles, tajada de plátano maduro y ensalada fresca.",
    categoryId: "carta",
    price: 25000,
    image: "/img/chuleton.jpg",
    images: ["/img/chuleton.jpg"],
    featured: true,
    active: true,
  },
  {
    id: "corr-3",
    name: "Pollo en Salsa",
    descripcion:
      "Presa de pollo cocida en salsa de la casa, acompañada de frijoles, tajada de plátano maduro y ensalada fresca.",
    categoryId: "carta",
    price: 28000,
    image: "/img/polloensalsa.jpg",
    images: ["/img/polloensalsa.jpg"],
    active: true,
  },
  {
    id: "corr-4",
    name: "Rollito de Carne",
    descripcion:
      "Rollito de carne bañado en salsa cremosa, servido con papas doradas, arroz blanco, plátano maduro y ensalada fresca.",
    categoryId: "carta",
    price: 22000,
    image: "/img/rolode carne.jpg",
    images: ["/img/rolode carne.jpg"],
    active: true,
  },
  {
    id: "chef-4",
    name: "Arroz de Pollo",
    descripcion:
      "Arroz con pollo tradicional acompañado de papas a la francesa, ensalada fresca y salsa.",
    categoryId: "carta",
    price: 115000,
    image: "/img/arrozdepollo.jpg",
    images: ["/img/arrozdepollo.jpg"],
    tag: "Más Vendido",
    featured: true,
    active: true,
  },

  // Almuerzos Antorcha
  {
    id: "alm-1",
    name: "Sancocho de Pescado",
    subcategoria: "Sopas",
    descripcion:
      "Sancocho tradicional preparado con pescado en caldo casero de la casa, servido caliente con todo el sabor tradicional.",
    categoryId: "almuerzos",
    price: 0,
    priceDisplay: "Precio por confirmar",
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "alm-2",
    name: "Frijolada",
    subcategoria: "Sopas",
    descripcion:
      "Frijolada tradicional de cocción lenta con sabor casero, ideal para disfrutar en el almuerzo.",
    categoryId: "almuerzos",
    price: 0,
    priceDisplay: "Precio por confirmar",
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "corr-5",
    name: "Sancocho de Gallina",
    subcategoria: "Sopas",
    descripcion:
      "Tradicional sancocho con gallina criolla, papa, yuca y plátano, servido caliente con todo el sabor casero.",
    categoryId: "almuerzos",
    price: 24000,
    image:
      "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=800&h=600&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=800&h=600&fit=crop",
    ],
    tag: "Nuevo",
    active: true,
  },
  {
    id: "esp-3",
    name: "Arroz Antorcha",
    subcategoria: "Arroces",
    descripcion:
      "Arroz especial de la casa salteado con combinación de carnes, chorizo y verduras.",
    categoryId: "almuerzos",
    price: 38000,
    image:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/arrozantorcha-25Vl8zyEgQxZrGDzafdHwiMW30ajEB.jpg",
    images: [
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/arrozantorcha-25Vl8zyEgQxZrGDzafdHwiMW30ajEB.jpg",
    ],
    tag: "Popular",
    featured: true,
    active: true,
  },
  {
    id: "alm-3",
    name: "Arroz Endiablado",
    subcategoria: "Arroces",
    descripcion:
      "Arroz especial preparado al estilo de la casa con un toque intenso y picante.",
    categoryId: "almuerzos",
    price: 38000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "alm-4",
    name: "Arroz Marinero",
    subcategoria: "Arroces",
    descripcion:
      "Arroz marinero salteado con frutos del mar y sazón tradicional de la casa.",
    categoryId: "almuerzos",
    price: 35000,
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "mar-5",
    name: "Arroz con Camarones",
    subcategoria: "Arroces",
    descripcion:
      "Arroz preparado con camarones salteados y sazón tradicional de la casa.",
    categoryId: "almuerzos",
    price: 35000,
    image:
      "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=800&h=600&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=800&h=600&fit=crop",
    ],
    active: true,
  },

  // Especialidades
  {
    id: "mar-3",
    name: "Cazuela de Mariscos",
    descripcion:
      "Cazuela caliente de mariscos preparada en salsa cremosa de la casa y servida en recipiente de barro tradicional.",
    categoryId: "especiales",
    price: 42000,
    image: "/img/casuela.jpg",
    images: ["/img/casuela.jpg"],
    tag: "Popular",
    active: true,
  },
  {
    id: "esp-5",
    name: "Cazuela de Camarones",
    descripcion:
      "Cazuela cremosa preparada con camarones frescos en salsa tradicional de la casa, servida caliente en barro.",
    categoryId: "especiales",
    price: 36000,
    image: "/img/casuela.jpg",
    images: ["/img/casuela.jpg"],
    tag: "Nuevo",
    active: true,
  },
  {
    id: "esp-6",
    name: "Camarones al Gusto",
    descripcion:
      "Camarones preparados a tu elección entre encocados, apanados, ceviche, al ajillo o cóctel.",
    categoryId: "especiales",
    price: 32000,
    priceDisplay: "Desde $32.000",
    preparaciones: [
      { nombre: "Encocados", precio: 34000 },
      { nombre: "Apanados", precio: 32000 },
      { nombre: "Ceviche", precio: 32000, image: "/img/ceviche.jpg" },
      { nombre: "Al ajillo", precio: 34000 },
      { nombre: "Cóctel", precio: 32000 },
    ],
    image:
      "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=800&h=600&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=800&h=600&fit=crop",
      "/img/ceviche.jpg",
    ],
    active: true,
  },

  // Pescados
  {
    id: "carta-5",
    name: "Tilapia",
    descripcion:
      "Tilapia fresca preparada a tu elección (frita, al ajillo, encocada, a la criolla, en salsa de camarones o en salsa marinera), acompañada de arroz blanco, patacones, ensalada fresca y limón.",
    categoryId: "pescados",
    price: 27000,
    priceDisplay: "Desde $27.000",
    preparaciones: createFishPreparations({
      frito: 27000,
      ajillo: 30000,
      encocado: 30000,
      criolla: 30000,
      camarones: 35000,
      marinera: 35000,
    }),
    image: "/img/tilapia.jpg",
    images: ["/img/tilapia.jpg"],
    tag: "Popular",
    active: true,
  },
  {
    id: "carta-4",
    name: "Sierra",
    descripcion:
      "Pescado sierra preparado a elección en seis estilos tradicionales, servido con arroz blanco, patacones, ensalada fresca y limón.",
    categoryId: "pescados",
    price: 28000,
    priceDisplay: "Desde $28.000",
    preparaciones: createFishPreparations({
      frito: 28000,
      ajillo: 32000,
      encocado: 32000,
      criolla: 32000,
      camarones: 37000,
      marinera: 40000,
    }),
    image: "/img/sierra carta.jpg",
    images: ["/img/sierra carta.jpg"],
    active: true,
  },
  {
    id: "mar-4",
    name: "Trucha",
    descripcion:
      "Trucha fresca preparada al gusto (frita, al ajillo, encocada, a la criolla, en salsa de camarones o marinera), acompañada de arroz blanco, patacones y ensalada fresca.",
    categoryId: "pescados",
    price: 24000,
    priceDisplay: "Desde $24.000",
    preparaciones: createFishPreparations({
      frito: 24000,
      ajillo: 28000,
      encocado: 28000,
      criolla: 28000,
      camarones: 30000,
      marinera: 32000,
    }),
    image: "/img/truchaensaladecamaron.jpg",
    images: ["/img/truchaensaladecamaron.jpg"],
    tag: "Imperdible",
    featured: true,
    active: true,
  },
  {
    id: "mar-1",
    name: "Pargo",
    descripcion:
      "Pargo preparado a elección (frito, al ajillo, encocado, a la criolla, en salsa de camarones o en salsa marinera), servido con arroz blanco, patacones, ensalada fresca y limón.",
    categoryId: "pescados",
    price: 35000,
    priceDisplay: "Desde $35.000",
    preparaciones: createFishPreparations({
      frito: 35000,
      ajillo: 38000,
      encocado: 38000,
      criolla: 38000,
      camarones: 43000,
      marinera: 43000,
    }),
    image: "/img/pargo.jpg",
    images: ["/img/pargo.jpg"],
    tag: "Popular",
    active: true,
  },
  {
    id: "pes-5",
    name: "Pelada",
    descripcion:
      "Pescado pelada preparado a tu elección entre nuestras seis preparaciones tradicionales de la casa.",
    categoryId: "pescados",
    price: 35000,
    priceDisplay: "Desde $35.000",
    preparaciones: createFishPreparations({
      frito: 35000,
      ajillo: 38000,
      encocado: 38000,
      criolla: 38000,
      camarones: 43000,
      marinera: 43000,
    }),
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },

  // Mariscos
  {
    id: "mar-2",
    name: "Camarones al Ajillo",
    descripcion:
      "Camarones frescos salteados al ajillo con ajo y sazón de la casa.",
    categoryId: "mariscos",
    price: 34000,
    image:
      "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=800&h=600&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=800&h=600&fit=crop",
    ],
    active: true,
  },
  {
    id: "carta-6",
    name: "Ceviche",
    descripcion:
      "Ceviche de camarones en salsa roja con cebolla, cilantro y tiras crocantes de plátano verde.",
    categoryId: "mariscos",
    price: 32000,
    image: "/img/ceviche.jpg",
    images: ["/img/ceviche.jpg"],
    active: true,
  },

  // Picadas
  {
    id: "pic-1",
    name: "Picada Personal",
    descripcion:
      "Porción individual con selección de carnes a la brasa, papas a la francesa, plátano maduro, tomate, limón y salsa de la casa.",
    categoryId: "picadas",
    price: 30000,
    image: "/img/costilascarta.jpg",
    images: ["/img/costilascarta.jpg"],
    active: true,
  },
  {
    id: "pic-2",
    name: "Picada XL",
    descripcion:
      "Picada ideal para dos personas con variedad de carnes, papas a la francesa, plátano maduro, limón y salsa de la casa.",
    categoryId: "picadas",
    price: 45000,
    image: "/img/costilascarta.jpg",
    images: ["/img/costilascarta.jpg"],
    tag: "Popular",
    active: true,
  },
  {
    id: "pic-3",
    name: "Picada XXL",
    descripcion:
      "Abundante picada para compartir entre tres o cuatro personas con variedad de carnes, papas, plátano maduro y salsa de la casa.",
    categoryId: "picadas",
    price: 65000,
    image: "/img/costilascarta.jpg",
    images: ["/img/costilascarta.jpg"],
    active: true,
  },

  // Menú del Día
  {
    id: "carta-1",
    name: "Bandeja Paisa",
    descripcion:
      "Tradicional bandeja paisa servida en cazuela de barro con frijoles, chicharrón, carne molida, chorizo, huevo frito, aguacate y plátano maduro.",
    categoryId: "menu-dia",
    price: 30000,
    image: "/img/bandejapaisa.jpg",
    images: ["/img/bandejapaisa.jpg"],
    tag: "Popular",
    featured: true,
    active: true,
  },
  {
    id: "esp-4",
    name: "Chicharrón",
    descripcion:
      "Chicharrón crocante de cerdo acompañado de arroz blanco, plátano maduro, ensalada fresca y limón.",
    categoryId: "menu-dia",
    price: 17000,
    image: "/img/chicharon.jpg",
    images: ["/img/chicharon.jpg"],
    active: true,
  },
  {
    id: "dia-3",
    name: "Filete de Tilapia",
    descripcion:
      "Filete de tilapia cocinado al punto ideal y servido como plato especial en nuestro menú del día.",
    categoryId: "menu-dia",
    price: 21000,
    image: "/img/tilapia.jpg",
    images: ["/img/tilapia.jpg"],
    active: true,
  },
  {
    id: "esp-2",
    name: "Chorizo",
    descripcion:
      "Chorizos asados acompañados de arroz blanco, papa cocida, ensalada fría, salsa de la casa y limón.",
    categoryId: "menu-dia",
    price: 15000,
    image: "/img/chorizo.jpg",
    images: ["/img/chorizo.jpg"],
    active: true,
  },
  {
    id: "carta-2",
    name: "Costillas",
    descripcion:
      "Jugosas costillas disponibles ahumadas, en salsa BBQ o en salsa de coco, acompañadas de arroz blanco, frijoles, huevo frito, plátano maduro y ensalada fresca.",
    categoryId: "menu-dia",
    price: 17000,
    preparaciones: [
      { nombre: "Ahumadas", precio: 17000 },
      { nombre: "En salsa BBQ", precio: 17000 },
      { nombre: "En salsa de coco", precio: 17000 },
    ],
    image: "/img/bandejacostilla.jpg",
    images: ["/img/bandejacostilla.jpg"],
    active: true,
  },
  {
    id: "dia-6",
    name: "Carne en Bistec",
    descripcion:
      "Carne preparada en salsa tipo bistec con proteína a elegir entre res, cerdo o pollo, acompañada de arroz blanco, papas a la francesa y ensalada fresca.",
    categoryId: "menu-dia",
    price: 15000,
    preparaciones: [
      { nombre: "Res", precio: 15000 },
      { nombre: "Cerdo", precio: 15000 },
      { nombre: "Pollo", precio: 15000 },
    ],
    image: "/img/carnebiste.jpg",
    images: ["/img/carnebiste.jpg"],
    active: true,
  },
  {
    id: "dia-7",
    name: "Carne Encebollada",
    descripcion:
      "Corte a elegir entre res, cerdo o pollo salteado con cebolla en su punto de cocción.",
    categoryId: "menu-dia",
    price: 15000,
    preparaciones: [
      { nombre: "Res", precio: 15000 },
      { nombre: "Cerdo", precio: 15000 },
      { nombre: "Pollo", precio: 15000 },
    ],
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },

  // Corriente o Normal
  {
    id: "corr-6",
    name: "Almuerzo Corriente o Normal",
    descripcion:
      "Almuerzo casero del día con proteína a elección, arroz blanco, grano o principio, plátano maduro y ensalada fresca.",
    categoryId: "corrientes",
    price: 14000,
    priceDisplay: "$14.000 - $15.000",
    preparaciones: [
      { nombre: "Opción $14.000", precio: 14000 },
      { nombre: "Opción $15.000", precio: 15000 },
    ],
    image: "/img/menudia.jpg",
    images: ["/img/menudia.jpg"],
    tag: "Popular",
    active: true,
  },
  {
    id: "corr-1",
    name: "Almuerzo Ejecutivo",
    descripcion:
      "Sopa del día, arroz, proteína a elección, ensalada y jugo natural.",
    categoryId: "corrientes",
    price: 18000,
    image:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&h=600&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&h=600&fit=crop",
    ],
    active: true,
  },

  // A la Parrilla
  {
    id: "par-1",
    name: "Carne de Res",
    descripcion:
      "Corte de carne de res asado a la parrilla al carbón, acompañado de arroz blanco, papa cocida, plátano maduro y ensalada fresca.",
    categoryId: "parrilla",
    price: 0,
    priceDisplay: "Precio por confirmar",
    image: "/img/carne res.jpg",
    images: ["/img/carne res.jpg"],
    active: true,
  },
  {
    id: "par-2",
    name: "Carne de Cerdo",
    descripcion:
      "Corte de carne de cerdo sellado a la parrilla con el sabor tradicional de la brasa.",
    categoryId: "parrilla",
    price: 0,
    priceDisplay: "Precio por confirmar",
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "par-3",
    name: "Filete de Pollo",
    descripcion:
      "Filete de pechuga de pollo asado a la parrilla al carbón con sazón de la casa.",
    categoryId: "parrilla",
    price: 0,
    priceDisplay: "Precio por confirmar",
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },

  // Chuletas
  {
    id: "chu-1",
    name: "Chuleta de Cerdo",
    descripcion:
      "Chuleta de cerdo dorada y preparada al estilo de la casa.",
    categoryId: "chuletas",
    price: 0,
    priceDisplay: "Precio por confirmar",
    image: "/img/chuleton.jpg",
    images: ["/img/chuleton.jpg"],
    active: true,
  },
  {
    id: "chu-2",
    name: "Chuleta de Pollo",
    descripcion: "Chuleta de pollo dorada al estilo de la casa.",
    categoryId: "chuletas",
    price: 0,
    priceDisplay: "Precio por confirmar",
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },

  // Principios
  {
    id: "pri-1",
    name: "Yuca Frita",
    descripcion:
      "Porción de yuca frita dorada y crocante por fuera, ideal como principio o acompañamiento.",
    categoryId: "principios",
    price: 0,
    priceDisplay: "Precio por confirmar",
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
  {
    id: "pri-2",
    name: "Ensalada de Brócoli",
    descripcion:
      "Ensalada fresca preparada con brócoli como principio o acompañamiento del día.",
    categoryId: "principios",
    price: 0,
    priceDisplay: "Precio por confirmar",
    image: "/placeholder.svg",
    images: ["/placeholder.svg"],
    active: true,
  },
];

export const INITIAL_FEATURED_BANNER: FeaturedBannerConfig = {
  active: true,
  badge: "PROMO DESTACADA",
  title: "Cumpleañeros Gratis",
  description:
    "El día de tu cumpleaños disfruta un descuento especial en nuestros platos especiales. Solo presenta tu documento de identidad y celebra con nosotros.",
  image: "/img/ceviche.jpg",
  whatsappMessage:
    "Hola, quiero reservar la promo de Cumpleañeros Gratis y recibir más información.",
  conditionsIntro:
    "Revisa los términos aplicables para disfrutar tu beneficio de cumpleaños en Antorcha y Carbones.",
  conditions: [
    "El beneficio/descuento de cumpleaños cubre únicamente platos especiales de la carta.",
    "No aplica para almuerzos ejecutivos, menús del día, bebidas ni adiciones.",
    "Válido únicamente presentando el documento de identidad original el día del cumpleaños.",
    "No es acumulable con otras promociones ni descuentos.",
  ],
};

export const INITIAL_PROMOTIONS: StorePromotion[] = [
  {
    id: "promo-1",
    title: "2x1 en Bagre",
    description:
      "Todos los martes disfruta de nuestra parrillada especial al 2x1. Perfecta para compartir en familia.",
    discount: "50%",
    originalPrice: 220000,
    promoPrice: 110000,
    image: "/img/bagresalsa.jpg",
    validUntil: "Solo Martes",
    badge: "Oferta Estrella",
    badgeColor: "primary",
    active: true,
  },
  {
    id: "promo-2",
    title: "Almuerzo Ejecutivo",
    description:
      "Almuerzo ejecutivo completo de lunes a viernes con sopa, plato fuerte y jugo.",
    discount: "25%",
    originalPrice: 24000,
    promoPrice: 18000,
    image: "/img/menudia.jpg",
    validUntil: "Lun - Vie 12pm-3pm",
    badge: "Diario",
    badgeColor: "accent",
    active: true,
  },
  {
    id: "promo-3",
    title: "Noche de Mariscos",
    description:
      "Los jueves toda la carta de mariscos con 20% de descuento. Frescura del Pacífico en tu mesa.",
    discount: "20%",
    image: "/img/sierra carta.jpg",
    validUntil: "Solo Jueves",
    badge: "Imperdible",
    badgeColor: "secondary",
    active: true,
  },
  {
    id: "promo-4",
    title: "Combo Familiar",
    description:
      "Parrillada completa + 4 bebidas + postre para toda la familia. Ahorra más compartiendo.",
    discount: "30%",
    originalPrice: 280000,
    promoPrice: 196000,
    image: "/img/chicharon.jpg",
    validUntil: "Fines de Semana",
    badge: "Familiar",
    badgeColor: "primary",
    active: true,
  },
];

export const INITIAL_SITE_SETTINGS: SiteSettings = {
  whatsappPhone: "573207850354",
  floatingWhatsappMessage:
    "¡Hola, Antorcha y Carbones! 👋 Vengo desde su página web y me gustaría hacer un pedido o consultar sobre el menú de hoy.",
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
  products: INITIAL_PRODUCTS,
  promotions: INITIAL_PROMOTIONS,
  featuredBanner: INITIAL_FEATURED_BANNER,
  settings: INITIAL_SITE_SETTINGS,
};
