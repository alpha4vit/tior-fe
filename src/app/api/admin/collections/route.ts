import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin/session";
import {
  loadAdminCollections,
  saveAdminCollection,
} from "@/lib/admin/collections";
import type { AdminCollectionInput } from "@/lib/admin/types";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const items = await loadAdminCollections();
    return NextResponse.json({ items });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Не удалось загрузить коллекции" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const payload = (await req.json().catch(() => null)) as
    | AdminCollectionInput
    | null;
  if (!payload) {
    return NextResponse.json(
      { error: "Некорректные данные коллекции" },
      { status: 400 }
    );
  }
  try {
    const id = await saveAdminCollection(payload);
    return NextResponse.json({ id }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Не удалось сохранить коллекцию" },
      { status: 400 }
    );
  }
}
