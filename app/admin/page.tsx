import type { Metadata } from "next";
import AdminDashboard from "@/components/admin/admin-dashboard";

export const metadata: Metadata = {
  title: "Panel Administrador - Antorcha y Carbones",
  description:
    "Administración de productos, precios, imágenes y promociones de Antorcha y Carbones.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminDashboard />;
}
