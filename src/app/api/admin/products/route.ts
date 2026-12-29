import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin/session";
import { saveAdminProduct } from "@/lib/admin/catalog";
import type { AdminProductInput } from "@/lib/admin/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const payload = (await req.json().catch(() => null)) as
    | AdminProductInput
    | null;
  if (!payload) {
    return NextResponse.json({ error: "Некорректные данные товара" }, { status: 400 });
  }
  try {
    const id = await saveAdminProduct(payload);
    return NextResponse.json({ id }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Не удалось сохранить товар" },
      { status: 400 }
    );
  }
}
