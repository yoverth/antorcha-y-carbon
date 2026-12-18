import type { Metadata } from "next";
import { CookiesContent } from "@/components/legal-pages-content";

export const metadata: Metadata = {
  title: "Política de Cookies - Antorcha y Carbones",
  description:
    "Información sobre el uso de almacenamiento técnico esencial y cookies de terceros en el sitio web.",
};

export default function CookiesPage() {
  return <CookiesContent />;
}
