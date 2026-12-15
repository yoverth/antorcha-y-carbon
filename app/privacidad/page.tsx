import type { Metadata } from "next";
import { PrivacidadContent } from "@/components/legal-pages-content";

export const metadata: Metadata = {
  title: "Política de Privacidad y Tratamiento de Datos - Antorcha & Carbón",
  description:
    "Política de Privacidad y Tratamiento de Datos Personales bajo la Ley 1581 de 2012 en Colombia.",
};

export default function PrivacidadPage() {
  return <PrivacidadContent />;
}
