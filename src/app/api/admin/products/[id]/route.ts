import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin/session";
import {
  deleteAdminProduct,
  loadAdminProduct,
  saveAdminProduct,
} from "@/lib/admin/catalog";
import type { AdminProductInput } from "@/lib/admin/types";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const product = await loadAdminProduct(id);
  if (!product) {
    return NextResponse.json({ error: "Товар не найден" }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function PUT(req: NextRequest, ctx: Ctx) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const payload = (await req.json().catch(() => null)) as
    | AdminProductInput
    | null;
  if (!payload) {
    return NextResponse.json({ error: "Некорректные данные товара" }, { status: 400 });
  }
  try {
    await saveAdminProduct(payload, id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Не удалось сохранить товар" },
      { status: 400 }
    );
  }
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  try {
    const ok = await deleteAdminProduct(id);
    if (!ok) {
      return NextResponse.json({ error: "Товар не найден" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Не удалось удалить товар" },
      { status: 400 }
    );
  }
}
