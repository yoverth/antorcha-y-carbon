import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const EXPLORE_FULL_MENU_EVENT = "antorcha:explore-full-menu";
export const OPEN_PRODUCT_FROM_SEARCH_EVENT =
  "antorcha:open-product-from-search";
export const PENDING_SEARCH_PRODUCT_STORAGE_KEY =
  "antorcha:pending-search-product";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Normaliza texto eliminando diacríticos para búsquedas en español sin distinción de tildes ni mayúsculas. */
export function normalizeSearchText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/** Desplaza suavemente la página hacia una sección existente por su id. */
export function scrollToSection(sectionId: string) {
  document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
}
