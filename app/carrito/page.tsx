import type { Metadata } from "next";
import Header from "@/components/header";
import Footer from "@/components/footer";
import CartPageContent from "@/components/cart-page-content";

export const metadata: Metadata = {
  title: "Carrito de Pedidos - Antorcha y Carbones",
  description:
    "Revisa los platos de tu pedido en Antorcha y Carbones y confírmalo directamente por WhatsApp.",
};

export default function CarritoPage() {
  return (
    <main className="min-h-screen bg-background flex flex-col">
      <Header />
      <div className="flex-1 pt-20">
        <CartPageContent />
      </div>
      <Footer />
    </main>
  );
}
