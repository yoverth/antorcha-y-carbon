import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const EXPLORE_FULL_MENU_EVENT = "antorcha:explore-full-menu";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Desplaza suavemente la página hacia una sección existente por su id. */
export function scrollToSection(sectionId: string) {
  document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
}
