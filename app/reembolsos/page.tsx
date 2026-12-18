import type { Metadata } from "next";
import { ReembolsosContent } from "@/components/legal-pages-content";

export const metadata: Metadata = {
  title: "Política de Cancelaciones y Reembolsos - Antorcha y Carbones",
  description:
    "Política de cancelaciones, devoluciones y reposiciones conforme al Estatuto del Consumidor (Ley 1480 de 2012) en Colombia.",
};

export default function ReembolsosPage() {
  return <ReembolsosContent />;
}
