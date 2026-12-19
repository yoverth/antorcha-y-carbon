import type { Metadata } from "next";
import AdminDashboard from "@/components/admin/admin-dashboard";

export const metadata: Metadata = {
  title: "Panel Administrador - Antorcha y Carbones",
  description:
    "Administración de categorías, productos, precios, imágenes y configuración de Antorcha y Carbones.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminDashboard />;
}
