import type { Metadata } from "next";
import AdminDashboard from "@/components/admin/admin-dashboard";

export const metadata: Metadata = {
  title: "Panel Administrador - Antorcha & Carbón",
  description:
    "Administración de productos, precios, imágenes y promociones de Antorcha & Carbón.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminDashboard />;
}
