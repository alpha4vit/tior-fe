import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin/session";
import { loadAdminCatalog } from "@/lib/admin/catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const catalog = await loadAdminCatalog();
    return NextResponse.json(catalog);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Не удалось загрузить каталог" },
      { status: 500 }
    );
  }
}
