import type { Metadata } from "next";
import Header from "@/components/header";
import HistorySection from "@/components/history-section";
import Footer from "@/components/footer";

export const metadata: Metadata = {
  title: "Nuestra Historia - Antorcha & Carbón",
  description:
    "Conoce la historia de Sandra Torres, fundadora de Antorcha & Carbón en Pasto, Nariño.",
};

export default function NosotrosPage() {
  return (
    <main className="min-h-screen bg-background flex flex-col">
      <Header />
      <div className="flex-1 pt-20">
        <HistorySection />
      </div>
      <Footer />
    </main>
  );
}
