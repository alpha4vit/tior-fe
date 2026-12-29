import type { Metadata } from "next";
import { isAdmin } from "@/lib/admin/session";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminCatalogClient } from "@/components/admin/AdminCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Админ-панель",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authenticated = await isAdmin();
  if (!authenticated) {
    return <AdminLogin />;
  }
  return <AdminCatalogClient />;
}
