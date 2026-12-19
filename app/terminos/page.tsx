import type { Metadata } from "next";
import { TerminosContent } from "@/components/legal-pages-content";

export const metadata: Metadata = {
  title: "Términos y Condiciones - Antorcha y Carbones",
  description:
    "Términos y condiciones de uso del sitio web, precios en COP, disponibilidad de menú, pedidos a domicilio y aviso de alérgenos.",
};

export default function TerminosPage() {
  return <TerminosContent />;
}
